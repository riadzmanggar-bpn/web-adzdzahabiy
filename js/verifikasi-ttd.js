
// ==========================================================
// VERIFIKASI TANDA TANGAN DIGITAL
// Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy
// ==========================================================

const VERIFY_API_URL =
"https://script.google.com/macros/s/AKfycbz3-EJ-bmq9J4XPH_g64qFyCGfdS4cd96-Zxps92SmfFlUe5wlcJIL8zZ6D5sdoXhJttQ/exec";

// ==========================================================
// ELEMENT HTML
// ==========================================================

const verifyPanel = document.getElementById("documentVerifyPanel");

// ==========================================================
// TAMPILKAN STATUS
// ==========================================================

function setStatus(message, type = "info") {

    if (!verifyPanel) return;

    const status = document.getElementById("verifyStatus");

    if (!status) return;

    status.className = "alert alert-" + type;
    status.textContent = message;
    status.hidden = false;
}

// ==========================================================
// TAMPILKAN DATA DOKUMEN
// ==========================================================

function setDocumentData(data) {

    const fields = {
        verifyNama: data.namaPenandatangan,
        verifyJabatan: data.jabatan,
        verifyFile: data.namaFile,
        verifyHalaman: data.jumlahHalaman,
        verifyTanggal: data.tanggalTerbit,
        verifyStatus: data.status
    };

    Object.entries(fields).forEach(([id, value]) => {

        const element = document.getElementById(id);

        if (element) {
            element.textContent = value ?? "-";
        }

    });
}

// ==========================================================
// VERIFIKASI DOKUMEN
// ==========================================================

async function verifyDocument() {

    const params = new URLSearchParams(window.location.search);
    const documentId = params.get("id");

    if (!verifyPanel) return;

    verifyPanel.hidden = false;

    if (!documentId) {

        setStatus(
            "ID dokumen tidak ditemukan. Silakan pindai QR Code pada dokumen.",
            "warning"
        );

        return;
    }

    setStatus("Sedang memeriksa keabsahan dokumen...", "info");

    try {

        const url =
            VERIFY_API_URL +
            "?action=verify&id=" +
            encodeURIComponent(documentId);

        const response = await fetch(url);
        const data = await response.json();

        if (!data.success) {

            setStatus(
                data.message || "Dokumen tidak ditemukan atau belum terdaftar.",
                "danger"
            );

            return;
        }

        setDocumentData(data);

        setStatus(
            "Dokumen terdaftar dalam sistem verifikasi TTD Rumah Tahfizhul Qur'an Al Imam Adz Dzahabiy.",
            "success"
        );

    } catch (error) {

        console.error("Verifikasi TTD:", error);

        setStatus(
            "Tidak dapat menghubungi server verifikasi. Silakan coba kembali.",
            "danger"
        );

    }
}

// ==========================================================
// JALANKAN VERIFIKASI SAAT HALAMAN DIBUKA
// ==========================================================

document.addEventListener("DOMContentLoaded", verifyDocument);
