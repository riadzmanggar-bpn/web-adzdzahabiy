
/* ==========================================================
   POPUP DETAIL PENYAKIT BIAS
========================================================== */

const biasDetails = {
    campak: {
        title: "Campak",
        content: `
            <p>
                Campak merupakan penyakit yang sangat menular (infeksius)
                yang disebabkan oleh <em>Morbillivirus</em>.
            </p>
            <p>
                Diperkirakan pada tahun 2018, lebih dari 140.000 kematian
                akibat campak terjadi terutama pada anak berusia kurang
                dari 5 tahun. Pada tahun 2020, total 93.913 kasus campak
                dilaporkan di dunia, dengan 10 negara yang melaporkan kasus
                terbanyak adalah Nigeria, Brazil, India, Kongo, Yaman,
                Somalia, Pakistan, Uzbekistan, Burundi dan Tanzania.
            </p>
            <p>
                Campak termasuk penyakit yang menular melalui percikan
                ludah dengan gejala demam, ruam makulo papular dan gejala
                lain seperti batuk, pilek dan/atau konjungtivitis.
            </p>
            <p>
                Campak dapat menyebabkan <em>immune amnesia</em> yang akan
                mempengaruhi sistem kekebalan tubuh yang membuat penderita
                rentan untuk terkena penyakit lain seperti Pneumonia,
                Diare dan Radang selaput otak.
            </p>
        `
    },

    rubela: {
        title: "Rubela",
        content: `
            <p>
                Rubela adalah penyakit yang disebabkan oleh virus rubela.
                Virus ini menular melalui percikan ludah yang ditandai
                dengan gejala awal seperti demam ringan, ruam makulo
                papular dan pembengkakan pada kelenjar limfe di daerah
                leher dan belakang telinga.
            </p>
            <p>
                Virus rubela jika menular pada ibu hamil terutama trimester
                pertama dapat menembus sawar plasenta dan menginfeksi janin
                sehingga menyebabkan abortus, lahir mati atau cacat berat
                kongenital (<em>birth defects</em>) yang dikenal sebagai
                penyakit <em>Congenital Rubella Syndrome (CRS)</em>.
            </p>
            <p>
                Pada tahun 2020, sebanyak 7.420 kasus Rubela dilaporkan
                secara global. 10 negara yang melaporkan kasus terbanyak
                adalah India, Tiongkok, Kongo, Nigeria, Sudan, Yaman,
                Malaysia, Filipina, Indonesia dan Pakistan.
            </p>
        `
    },

    difteri: {
        title: "Difteri",
        content: `
            <p>
                Difteri adalah penyakit yang diakibatkan oleh bakteri
                Difteri yang memunculkan gejala utama seperti demam dan
                nyeri tenggorokan yang disertai adanya pseudomembran
                putih keabu-abuan yang sulit lepas, mudah berdarah apabila
                disentuh atau dilakukan manipulasi pada area tenggorokan.
            </p>
            <p>
                Penyakit ini dapat menyebabkan beberapa komplikasi seperti
                gagal jantung dan gangguan ginjal sehingga memiliki tingkat
                kematian yang tinggi.
            </p>
            <p>
                Pada tahun 2017, WHO melaporkan sebanyak 8.819 kasus
                Difteri terjadi di dunia dengan hampir 90% terjadi di
                regional Asia Tenggara. India, Nepal dan Indonesia
                menyumbangkan sekitar 96-99% kasus Difteri di Asia Tenggara.
            </p>
        `
    },

    tetanus: {
        title: "Tetanus Neonatorum",
        content: `
            <p>
                Tetanus merupakan infeksi akut yang disebabkan oleh spora
                bakteri <em>Clostridium tetani</em>. Jika mengenai bayi
                berusia kurang dari 28 hari maka disebut sebagai
                tetanus neonatorum.
            </p>
            <p>
                Gejalanya berupa spasme otot, kejang, kesulitan dalam
                menelan dan bernafas.
            </p>
            <p>
                Diperkirakan 34.000 bayi meninggal akibat tetanus di tahun
                2015. Jumlah ini sudah sangat jauh berkurang sebesar 96%
                dibandingkan jumlah kasus pada tahun 1988 terutama setelah
                dilakukannya perbaikan program imunisasi dan persalinan
                yang bersih dan aman di negara-negara berkembang.
            </p>
        `
    },

    kanker: {
        title: "Kanker Leher Rahim",
        content: `
            <p>
                Kanker leher rahim merupakan keganasan yang terjadi pada
                leher rahim.
            </p>
            <p>
                Berdasarkan data Globocan 2020, kanker leher rahim
                menempati urutan kedua kanker pada perempuan di Indonesia
                dengan angka kejadian 24,4 per 100.000 orang dan angka
                kematian 14,4 per 100.000 orang.
            </p>
            <p>
                95% kanker leher rahim disebabkan oleh infeksi persisten
                <em>Human Papilloma Virus (HPV)</em> tipe onkogenik pada
                perempuan yang sudah kontak seksual.
            </p>
            <p>
                Ada dua golongan HPV risiko tinggi atau HPV onkogenik
                yaitu utamanya tipe 16, 18, dan 31, 33, 45, 52, 58;
                dan HPV risiko rendah atau HPV non-onkogenik yaitu
                tipe 6, 11, 32, dan sebagainya.
            </p>
            <p>
                Dua jenis HPV (16 dan 18) menyebabkan 70% kanker leher
                rahim dan lesi pra-kanker.
            </p>
            <p>
                Pada umumnya kanker leher rahim ditemukan pada stadium
                lanjut sehingga mengakibatkan pembiayaan kesehatan
                semakin meningkat. Untuk itu, salah satu upaya yang
                efektif dalam pencegahan kanker leher rahim adalah
                dengan imunisasi.
            </p>
            <p>
                Berdasarkan rekomendasi WHO tahun 2017, kanker leher
                rahim yang disebabkan virus HPV dapat dicegah dengan
                pemberian dua dosis imunisasi HPV pada anak perempuan
                usia 9–14 tahun dengan interval 6–15 bulan.
            </p>
        `
    }
};


/* MEMBUKA POPUP */
function openBiasDetail(id) {
    const detail = biasDetails[id];
    const modal = document.getElementById("biasModal");
    const body = document.getElementById("biasModalBody");

    if (!detail || !modal || !body) return;

    body.innerHTML = `
        <h3>${detail.title}</h3>
        ${detail.content}
    `;

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
}


/* MENUTUP POPUP */
function closeBiasDetail() {
    const modal = document.getElementById("biasModal");

    if (!modal) return;

    modal.classList.remove("active");
    document.body.style.overflow = "";
}


/* EVENT POPUP */
document.addEventListener("DOMContentLoaded", function () {

    const modal = document.getElementById("biasModal");

    if (!modal) return;

    // Klik area gelap untuk menutup popup
    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeBiasDetail();
        }
    });

    // Tombol Escape untuk menutup popup
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            closeBiasDetail();
        }
    });

});
