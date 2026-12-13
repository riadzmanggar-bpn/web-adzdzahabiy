
 // ==========================================================
 // KONFIGURASI VERIFIKASI TTD
 // ==========================================================

const VERIFY_API_URL =
"https://script.google.com/macros/s/AKfycbz3-EJ-bmq9J4XPH_g64qFyCGfdS4cd96-Zxps92SmfFlUe5wlcJIL8zZ6D5sdoXhJttQ/exec";

// ==========================================================
// MODE HALAMAN: APLIKASI ATAU VERIFIKASI QR
// ==========================================================

const params = new URLSearchParams(window.location.search);
const documentId = params.get("id");

function initVerificationPage() {

    const ttdApp = document.getElementById("ttdApp");
    const verifyPanel = document.getElementById("documentVerifyPanel");

    if (documentId) {

        if (ttdApp) ttdApp.hidden = true;
        if (verifyPanel) verifyPanel.hidden = false;

        verifyDocument();

    } else {

        if (ttdApp) ttdApp.hidden = false;
        if (verifyPanel) verifyPanel.hidden = true;

    }

}


// ==========================================================
// TAMPILKAN STATUS
// ==========================================================

function setStatus(icon, title, message) {

    document.getElementById("verificationIcon").innerHTML =
        `<i class="bi ${icon}"></i>`;

    document.getElementById("verificationStatus").textContent =
        title;

    document.getElementById("verificationMessage").textContent =
        message;

}


// ==========================================================
// TAMPILKAN DATA DOKUMEN
// ==========================================================

function setDocumentData(doc) {

    document.getElementById("verifyDocumentId").textContent =
        doc.id || "-";

    document.getElementById("verifySigner").textContent =
        doc.namaPenandatangan || "-";

    document.getElementById("verifyPosition").textContent =
        doc.jabatan || "-";

    document.getElementById("verifyFileName").textContent =
        doc.namaFile || "-";

    document.getElementById("verifyPageCount").textContent =
        doc.jumlahHalaman || "-";

    document.getElementById("verifyIssueDate").textContent =
        doc.tanggalTerbit || "-";

    document.getElementById("verifyDocStatus").textContent =
        doc.status || "-";

}


// ==========================================================
// PROSES VERIFIKASI
// ==========================================================

async function verifyDocument() {

    if (!documentId) return;

    document.getElementById("verifyDocumentId").textContent =
        documentId;

    setStatus(
        "bi-hourglass-split",
        "Memeriksa Dokumen",
        "Sedang menghubungkan ke sistem verifikasi."
    );

    try {

        const response = await fetch(
            VERIFY_API_URL +
            "?action=verify&id=" +
            encodeURIComponent(documentId)
        );

        if (!response.ok) {
            throw new Error("Gagal menghubungi server.");
        }

        const result = await response.json();

        if (result.success && result.document) {

            setDocumentData(result.document);

            setStatus(
                "bi-patch-check-fill",
                "Dokumen Terdaftar",
                "Dokumen ditemukan dan tercatat dalam database verifikasi internal Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy."
            );

        } else {

            document.getElementById("verifyDocStatus").textContent =
                "TIDAK TERDAFTAR";

            setStatus(
                "bi-x-circle",
                "Dokumen Tidak Terdaftar",
                result.message || "Dokumen tidak ditemukan dalam database."
            );

        }

    } catch (error) {

        console.error("Verifikasi TTD:", error);

        setStatus(
            "bi-exclamation-triangle",
            "Verifikasi Gagal",
            "Tidak dapat menghubungi sistem verifikasi. Silakan coba kembali."
        );

    }

}


// ==========================================================
// JALANKAN SAAT HALAMAN DIMUAT
// ==========================================================

initVerificationPage();
