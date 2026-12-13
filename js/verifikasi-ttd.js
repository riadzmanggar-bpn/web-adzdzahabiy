// ========================================
// VERIFIKASI DOKUMEN MELALUI QR
// ========================================

const VERIFY_API_URL =
"https://script.google.com/macros/s/AKfycbz3-EJ-bmq9J4XPH_g64qFyCGfdS4cd96-Zxps92SmfFlUe5wlcJIL8zZ6D5sdoXhJttQ/exec";

document.addEventListener("DOMContentLoaded", verifyDocument);

async function verifyDocument() {

    const params = new URLSearchParams(window.location.search);
    const documentId = params.get("id");

    const app = document.getElementById("ttdApp");
    const panel = document.getElementById("documentVerifyPanel");

    if (!documentId) return;

    if (app) app.hidden = true;
    if (panel) panel.hidden = false;

    setText("verificationStatus", "Memeriksa Dokumen");
    setText("verificationMessage", "Sedang menghubungkan ke sistem verifikasi.");

    try {

        const url = VERIFY_API_URL
            + "?action=verify&id="
            + encodeURIComponent(documentId);

        const response = await fetch(url);
        const result = await response.json();

        console.log("Hasil verifikasi:", result);

        if (!result.success || !result.document) {
            throw new Error(result.message || "Dokumen tidak ditemukan.");
        }

        // Data berada di dalam objek result.document
        const doc = result.document;

        setText("verifyDocumentId", doc.id);
        setText("verifySigner", doc.namaPenandatangan);
        setText("verifyPosition", doc.jabatan);
        setText("verifyFileName", doc.namaFile);
        setText("verifyPageCount", doc.jumlahHalaman);
        setText("verifyIssueDate", doc.tanggalTerbit);
        setText("verifyDocStatus", doc.status);

        setText("verificationStatus", "Dokumen Terdaftar");
        setText(
            "verificationMessage",
            "Dokumen berhasil diverifikasi dalam database Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy."
        );

    } catch (error) {

        console.error("Verifikasi gagal:", error);

        setText("verificationStatus", "Verifikasi Gagal");
        setText("verificationMessage", error.message);

    }
}

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {
        element.textContent = value || "-";
    }
}