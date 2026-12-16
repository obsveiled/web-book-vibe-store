/**
 * Google Apps Script — Auto-Create Folder Per Invoice & Save Files to Google Drive
 *
 * Cara Pasang (untuk Seller / Pemilik Baru):
 * 1. Buka https://script.google.com -> Klik "New Project"
 * 2. Hapus semua kode bawaan, lalu paste seluruh kode di file ini.
 * 3. Klik "Deploy" -> "New deployment" -> Pilih tipe "Web app".
 * 4. Execute as: "Me" (akun Google Anda)
 *    Who has access: "Anyone" (agar pembeli bisa upload tanpa login Google)
 * 5. Klik "Deploy", izinkan akses Google Drive, lalu copy "Web app URL".
 * 6. Buka Admin Dashboard website store Anda -> Tab "Store & Drive" -> Paste URL tersebut!
 */

function doPost(e) {
  try {
    var payload = JSON.parse(e.postData.contents);
    var mainFolderName = payload.mainFolderName || 'Orderan Book Store';
    var invoiceFolderName = payload.invoiceFolderName || ('Order_' + new Date().getTime());
    var files = payload.files || [];

    // 1. Cari atau buat folder utama orderan di Google Drive seller
    var mainFolder = getOrCreateFolder_(DriveApp.getRootFolder(), mainFolderName);

    // 2. Buat folder khusus untuk invoice ini (1 invoice = 1 folder berisi bukti bayar + foto format)
    var invoiceFolder = getOrCreateFolder_(mainFolder, invoiceFolderName);

    var uploadedFiles = [];
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      if (!f || !f.base64) continue;
      var decoded = Utilities.base64Decode(f.base64);
      var blob = Utilities.newBlob(decoded, f.mimeType || 'application/octet-stream', f.name || ('file_' + i));
      var createdFile = invoiceFolder.createFile(blob);
      uploadedFiles.push({
        id: createdFile.getId(),
        name: createdFile.getName(),
        url: createdFile.getUrl()
      });
    }

    // Opsional: Simpan juga ringkasan order sebagai file teks di dalam folder invoice
    if (payload.invoiceText) {
      invoiceFolder.createFile('INVOICE_RINGKASAN.txt', payload.invoiceText, MimeType.PLAIN_TEXT);
    }

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true,
        folderId: invoiceFolder.getId(),
        folderUrl: invoiceFolder.getUrl(),
        uploadedCount: uploadedFiles.length,
        uploadedFiles: uploadedFiles
      }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        ok: false,
        error: err.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getOrCreateFolder_(parentFolder, name) {
  var folders = parentFolder.getFoldersByName(name);
  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder.createFolder(name);
}
