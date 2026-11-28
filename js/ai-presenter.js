
/* =========================================
   REUSABLE AI ROBOT PRESENTER
   Component : components/ai-presenter.html
   CSS       : css/ai-presenter.css
========================================= */

(async function () {
    "use strict";

    // Cari URL file JS ini untuk menentukan lokasi komponen.
    const currentScript = document.currentScript;
    const scriptURL = currentScript
        ? currentScript.src
        : new URL("ai-presenter.js", window.location.href).href;

    const componentURL = new URL(
        "../components/ai-presenter.html",
        scriptURL
    );

    const cssURL = new URL(
        "../css/ai-presenter.css",
        scriptURL
    );

    // Muat CSS satu kali.
    if (!document.querySelector("[data-ai-presenter-css]")) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = cssURL.href;
        link.dataset.aiPresenterCss = "true";
        document.head.appendChild(link);
    }

    async function init() {
        const mounts = document.querySelectorAll("[data-ai-presenter]");

        if (!mounts.length) {
            console.warn(
                "AI Presenter: elemen [data-ai-presenter] tidak ditemukan."
            );
            return;
        }

        let html;

        try {
            const response = await fetch(componentURL);

            if (!response.ok) {
                throw new Error(
                    `Gagal memuat komponen: ${response.status} ${response.statusText}`
                );
            }

            html = await response.text();

        } catch (error) {
            console.error("AI Presenter:", error);

            mounts.forEach(mount => {
                mount.textContent =
                    "Panel AI Presenter gagal dimuat. Periksa path file.";
            });

            return;
        }

        mounts.forEach(mount => {
            mount.innerHTML = html;
            setupPresenter(mount);
        });
    }

    function setupPresenter(mount) {

        const panel = mount.querySelector(".ai-presenter");

        // Selector konten dapat ditentukan per halaman.
        const contentSelector =
            mount.dataset.content || ".news-detail-content";

        const contents = Array.from(
            document.querySelectorAll(contentSelector)
        );

        if (!panel) {
            console.error(
                "AI Presenter: markup .ai-presenter tidak ditemukan."
            );
            return;
        }

        const get = name =>
            panel.querySelector(`[data-speech="${name}"]`);

        const playBtn = get("play");
        const pauseBtn = get("pause");
        const resumeBtn = get("resume");
        const stopBtn = get("stop");
        const voiceSelect = get("voice");
        const rateInput = get("rate");
        const rateValue = get("rate-value");
        const statusText = get("status");
        const progressBar = get("progress");

        if (
            !playBtn || !pauseBtn || !resumeBtn || !stopBtn ||
            !voiceSelect || !rateInput || !rateValue ||
            !statusText || !progressBar
        ) {
            console.error(
                "AI Presenter: periksa elemen data-speech di ai-presenter.html."
            );
            return;
        }

        if (!contents.length) {
            statusText.textContent =
                `Konten berita "${contentSelector}" tidak ditemukan.`;

            playBtn.disabled = true;

            console.error(
                `AI Presenter: selector konten ${contentSelector} tidak ditemukan.`
            );

            return;
        }

        if (
            !("speechSynthesis" in window) ||
            !("SpeechSynthesisUtterance" in window)
        ) {
            statusText.textContent =
                "Browser ini tidak mendukung pembacaan suara.";

            playBtn.disabled = true;
            return;
        }

        const synth = window.speechSynthesis;

        let voices = [];
        let paragraphs = [];
        let currentIndex = 0;
        let sessionId = 0;
        let isPlaying = false;
        let isPaused = false;

        // =====================================
        // FILTER JENIS SUARA
        // =====================================

        const genderLabel = document.createElement("label");

        genderLabel.className = "ai-presenter-gender-label";
        genderLabel.textContent = "Jenis suara";
        genderLabel.style.display = "block";
        genderLabel.style.marginTop = "8px";
        genderLabel.style.fontSize = "0.9rem";

        const genderSelect = document.createElement("select");

        genderSelect.className = voiceSelect.className;
        genderSelect.dataset.speech = "gender";
        genderSelect.setAttribute(
            "aria-label",
            "Pilih jenis suara presenter"
        );

        genderSelect.style.width = "100%";
        genderSelect.style.marginBottom = "8px";

        [
            ["all", "Semua suara"],
            ["male", "Laki-laki"],
            ["female", "Perempuan"]
        ].forEach(([value, label]) => {

            const option = document.createElement("option");

            option.value = value;
            option.textContent = label;

            genderSelect.appendChild(option);
        });

        voiceSelect.parentNode.insertBefore(
            genderLabel,
            voiceSelect
        );

        voiceSelect.parentNode.insertBefore(
            genderSelect,
            voiceSelect
        );

        // =====================================
        // STATUS DAN TOMBOL
        // =====================================

        function setStatus(message) {
            statusText.textContent = message;
        }

        function updateButtons() {

            playBtn.disabled = isPlaying && !isPaused;
            pauseBtn.disabled = !isPlaying || isPaused;
            resumeBtn.disabled = !isPlaying || !isPaused;
            stopBtn.disabled = !isPlaying;

        }

        // =====================================
        // HIGHLIGHT TEKS
        // =====================================

        function clearHighlight() {

            contents.forEach(content => {

                content.querySelectorAll(".speech-current").forEach(el => {
                    el.classList.remove("speech-current");
                });

            });

        }

        // =====================================
        // AMBIL KONTEN BERITA
        // =====================================

        function getNewsElements() {

            return contents.flatMap(content => {

                return Array.from(
                    content.querySelectorAll(
                        "h1, h2, h3, h4, p, li, figcaption"
                    )
                ).filter(element => {

                    if (element.closest(".ai-presenter")) {
                        return false;
                    }

                    if (
                        element.closest(
                            "[hidden], script, style, nav, button"
                        )
                    ) {
                        return false;
                    }

                    return element.textContent.trim().length > 0;

                });

            });

        }

        // =====================================
        // DETEKSI JENIS SUARA
        // =====================================

        // Browser tidak menyediakan informasi gender voice
        // sebagai properti standar.
        // Deteksi berikut menggunakan petunjuk nama voice.

        function detectVoiceGender(voice) {

            const name = (
                `${voice.name} ${voice.voiceURI || ""}`
            ).toLowerCase();

            const femaleHints = [
                "female",
                "woman",
                "girl",
                "feminin",
                "perempuan",
                "wanita",
                "gadis",
                "damayanti",
                "zira",
                "susan",
                "samantha",
                "karen",
                "moira",
                "tessa",
                "victoria",
                "ava",
                "jenny",
                "aria",
                "natasha"
            ];

            const maleHints = [
                "male",
                "man",
                "boy",
                "masculin",
                "laki-laki",
                "pria",
                "ardi",
                "andika",
                "david",
                "mark",
                "james",
                "guy",
                "ryan",
                "alex",
                "daniel",
                "george",
                "thomas",
                "eric",
                "christopher"
            ];

            if (
                femaleHints.some(hint => name.includes(hint))
            ) {
                return "female";
            }

            if (
                maleHints.some(hint => name.includes(hint))
            ) {
                return "male";
            }

            return "unknown";
        }

        // =====================================
        // LOAD VOICES
        // =====================================

        function loadVoices() {

            const previousValue = voiceSelect.value;
            const selectedGender = genderSelect.value || "all";

            voices = synth.getVoices();

            voiceSelect.replaceChildren();

            if (!voices.length) {

                const option = document.createElement("option");

                option.value = "";
                option.textContent =
                    "Suara browser belum tersedia";

                voiceSelect.appendChild(option);

                return;
            }

            // Utamakan suara Indonesia.
            const sortedVoices = [...voices].sort((a, b) => {

                const aIndonesian =
                    a.lang.toLowerCase().startsWith("id");

                const bIndonesian =
                    b.lang.toLowerCase().startsWith("id");

                if (aIndonesian && !bIndonesian) return -1;
                if (!aIndonesian && bIndonesian) return 1;

                return a.name.localeCompare(b.name);

            });

            // Filter berdasarkan jenis suara.
            const filteredVoices = selectedGender === "all"
                ? sortedVoices
                : sortedVoices.filter(voice =>
                    detectVoiceGender(voice) === selectedGender
                );

            if (!filteredVoices.length) {

                const option = document.createElement("option");

                option.value = "";

                option.textContent =
                    selectedGender === "male"
                        ? "Suara laki-laki tidak terdeteksi"
                        : selectedGender === "female"
                            ? "Suara perempuan tidak terdeteksi"
                            : "Suara tidak tersedia";

                voiceSelect.appendChild(option);

                setStatus(
                    "Jenis suara ini belum tersedia atau belum teridentifikasi pada perangkat."
                );

                return;
            }

            // Tampilkan daftar suara.
            filteredVoices.forEach(voice => {

                const option = document.createElement("option");

                option.value = `${voice.name}|${voice.lang}`;

                const gender = detectVoiceGender(voice);

                const genderText =
                    gender === "male"
                        ? "Laki-laki"
                        : gender === "female"
                            ? "Perempuan"
                            : "Jenis tidak diketahui";

                option.textContent =
                    `${voice.name} (${voice.lang}) — ${genderText}`;

                voiceSelect.appendChild(option);

            });

            const previousExists = filteredVoices.some(voice =>
                `${voice.name}|${voice.lang}` === previousValue
            );

            // Default: suara Indonesia jika tersedia.
            const defaultVoice = filteredVoices.find(voice =>
                voice.lang.toLowerCase().startsWith("id")
            ) || filteredVoices[0];

            voiceSelect.value = previousExists
                ? previousValue
                : `${defaultVoice.name}|${defaultVoice.lang}`;

        }

        function getSelectedVoice() {

            return voices.find(voice =>
                `${voice.name}|${voice.lang}` === voiceSelect.value
            ) || null;

        }

        // Muat suara saat tersedia.
        loadVoices();

        synth.addEventListener(
            "voiceschanged",
            loadVoices
        );

        // =====================================
        // PEMBACAAN BERITA
        // =====================================

        function speakNext(activeSession) {

            if (
                activeSession !== sessionId ||
                !isPlaying ||
                isPaused
            ) {
                return;
            }

            // Semua teks selesai dibaca.
            if (currentIndex >= paragraphs.length) {

                isPlaying = false;
                isPaused = false;

                clearHighlight();

                panel.classList.remove("is-speaking");

                progressBar.style.width = "100%";

                setStatus("Pembacaan berita selesai.");

                updateButtons();

                return;
            }

            const element = paragraphs[currentIndex];

            const text = element.textContent.trim();

            if (!text) {

                currentIndex++;

                speakNext(activeSession);

                return;
            }

            // Highlight paragraf aktif.
            clearHighlight();

            element.classList.add("speech-current");

            element.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

            progressBar.style.width =
                `${(currentIndex / paragraphs.length) * 100}%`;

            const utterance =
                new SpeechSynthesisUtterance(text);

            const voice = getSelectedVoice();

            utterance.lang = voice
                ? voice.lang
                : "id-ID";

            if (voice) {
                utterance.voice = voice;
            }

            utterance.rate = Number(rateInput.value);
            utterance.pitch = 1;
            utterance.volume = 1;

            setStatus(
                `Membacakan bagian ${currentIndex + 1} dari ${paragraphs.length}`
            );

            utterance.onend = () => {

                if (
                    activeSession !== sessionId ||
                    !isPlaying
                ) {
                    return;
                }

                currentIndex++;

                speakNext(activeSession);

            };

            utterance.onerror = event => {

                if (activeSession !== sessionId) return;

                if (
                    event.error === "canceled" ||
                    event.error === "interrupted"
                ) {
                    return;
                }

                isPlaying = false;
                isPaused = false;

                clearHighlight();

                panel.classList.remove("is-speaking");

                setStatus(
                    "Suara gagal diputar. Silakan coba lagi."
                );

                updateButtons();

            };

            synth.speak(utterance);

        }

        // =====================================
        // PLAY
        // =====================================

        playBtn.addEventListener("click", () => {

            sessionId++;

            synth.cancel();

            paragraphs = getNewsElements();

            currentIndex = 0;

            isPlaying = true;
            isPaused = false;

            clearHighlight();

            panel.classList.add("is-speaking");

            progressBar.style.width = "0%";

            updateButtons();

            if (!paragraphs.length) {

                isPlaying = false;

                panel.classList.remove("is-speaking");

                setStatus("Konten berita tidak ditemukan.");

                updateButtons();

                return;
            }

            speakNext(sessionId);

        });

        // =====================================
        // PAUSE
        // =====================================

        pauseBtn.addEventListener("click", () => {

            if (!isPlaying || isPaused) return;

            synth.pause();

            isPaused = true;

            setStatus("Pembacaan dijeda.");

            updateButtons();

        });

        // =====================================
        // RESUME
        // =====================================

        resumeBtn.addEventListener("click", () => {

            if (!isPlaying || !isPaused) return;

            isPaused = false;

            synth.resume();

            setStatus("Melanjutkan pembacaan...");

            updateButtons();

        });

        // =====================================
        // STOP
        // =====================================

        stopBtn.addEventListener("click", () => {

            sessionId++;

            synth.cancel();

            isPlaying = false;
            isPaused = false;

            currentIndex = 0;

            clearHighlight();

            panel.classList.remove("is-speaking");

            progressBar.style.width = "0%";

            setStatus("Pembacaan dihentikan.");

            updateButtons();

        });

        // =====================================
        // KECEPATAN SUARA
        // =====================================

        rateInput.addEventListener("input", () => {

            rateValue.textContent =
                `${Number(rateInput.value).toFixed(1)}×`;

        });

        // =====================================
        // GANTI JENIS SUARA
        // =====================================

        genderSelect.addEventListener("change", () => {

            const wasPlaying = isPlaying;

            if (wasPlaying) {
                sessionId++;
                synth.cancel();
            }

            isPaused = false;

            loadVoices();

            if (wasPlaying) {

                if (!voiceSelect.value) {

                    isPlaying = false;

                    clearHighlight();

                    panel.classList.remove("is-speaking");

                    setStatus(
                        "Tidak ada suara dengan jenis tersebut."
                    );

                    updateButtons();

                    return;
                }

                speakNext(sessionId);

            }

        });

        // =====================================
        // GANTI SUARA
        // =====================================

        voiceSelect.addEventListener("change", () => {

            if (!isPlaying) return;

            const wasPaused = isPaused;

            sessionId++;

            synth.cancel();

            isPaused = false;

            speakNext(sessionId);

            if (wasPaused) {

                setStatus(
                    "Suara diganti. Tekan Pause jika diperlukan."
                );

            }

        });

        updateButtons();

    }

    // =====================================
    // DOM READY
    // =====================================

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            init
        );

    } else {

        init();

    }

})();
