document.addEventListener('DOMContentLoaded', () => {
    let isLoggedIn = false;
    let currentTool = "";
    let usageCount = localStorage.getItem('lamour_usage') || 0; // Inakumbuka idadi ya matumizi
    const FREE_LIMIT = 3; // Kikomo cha majaribio ya bure

    const translations = {
        sw: {
            login: "Bonyeza hapa ku-Login na Pi",
            welcome: "Karibu, @User_Wa_Pi",
            status: "Tafadhali Login Kwanza",
            ready: "Tayari! Chagua huduma kuanza.",
            upload: "Bofya hapa kuchagua File",
            convert: "Anza Kazi",
            pay_msg: "Majaribio yako ya bure yameisha. Tafadhali lipa 0.1 Pi kuendelea kutumia huduma hii.",
            tools: ["PDF kwenda Word", "Word kwenda PDF", "Compress PDF", "MP4 kwenda MP3", "Compress Video", "AI Dubbing & Tafsiri", "WA Status Splitter", "PDF to Any Language"]
        },
        en: {
            login: "Click here to Login with Pi",
            welcome: "Welcome, @User_Wa_Pi",
            status: "Please Login First",
            ready: "Ready! Select a tool to start.",
            upload: "Click here to select File",
            convert: "Start Conversion",
            pay_msg: "Your free trials are over. Please pay 0.1 Pi to continue using this service.",
            tools: ["PDF to Word", "Word to PDF", "Compress PDF", "MP4 to MP3", "Compress Video", "AI Dubbing & Translation", "WA Status Splitter", "PDF to Any Language"]
        }
    };

    const langSelector = document.getElementById('lang-selector');
    function updateLanguage(lang) {
        if(!isLoggedIn) document.getElementById('login-btn').innerText = translations[lang].login;
        else document.getElementById('login-btn').innerText = translations[lang].welcome;
        document.getElementById('status-text').innerText = isLoggedIn ? translations[lang].ready : translations[lang].status;
        document.getElementById('upload-trigger').innerText = translations[lang].upload;
        document.getElementById('convert-btn').innerText = translations[lang].convert;
        const cardTexts = document.querySelectorAll('.card p');
        translations[lang].tools.forEach((text, index) => { if(cardTexts[index]) cardTexts[index].innerText = text; });
    }
    langSelector.addEventListener('change', () => updateLanguage(langSelector.value));

    // LOGIN
    document.getElementById('login-btn').onclick = function() {
        isLoggedIn = true;
        updateLanguage(langSelector.value);
        this.style.background = "#4caf50";
        document.querySelectorAll('.card').forEach(card => card.classList.remove('locked'));
        alert("Login Successful!");
    };

    // SELECT TOOL
    document.querySelectorAll('.card').forEach(card => {
        card.onclick = function() {
            if (!isLoggedIn) return alert("Login First!");
            currentTool = this.getAttribute('data-tool');
            document.getElementById('status-text').innerText = "Huduma: " + currentTool;
            document.getElementById('convert-btn').disabled = false;
        };
    });

    document.getElementById('upload-trigger').onclick = () => { if(isLoggedIn) document.getElementById('fileInput').click(); };
    document.getElementById('fileInput').onchange = function() {
        if (this.files[0]) document.getElementById('file-display').innerText = "File: " + this.files[0].name;
    };

    // ANZA KAZI NA LOGIC YA MALIPO
    document.getElementById('convert-btn').onclick = async function() {
        const lang = langSelector.value;

        // ANGALIA KAMA KIKOMO KIMEPITILIZA
        if (usageCount >= FREE_LIMIT) {
            // Hapa ndipo Pi Payment SDK itakaa baadae
            alert(translations[lang].pay_msg);
            console.log("Inasubiri Malipo ya Pi...");
            return;
        }

        const file = document.getElementById('fileInput').files[0];
        if (!file) return;

        // Simulizi ya kazi
        document.getElementById('progress-container').style.display = 'block';
        let p = 0;
        let inv = setInterval(() => {
            p += 20;
            document.getElementById('progress-bar').style.width = p + "%";
            if(p >= 100) {
                clearInterval(inv);
                // ONGEZA IDADI YA MATUMIZI
                usageCount++;
                localStorage.setItem('lamour_usage', usageCount);
                
                alert("Kazi Imekamilika! (Majaribio yaliyobaki: " + (FREE_LIMIT - usageCount) + ")");
                document.getElementById('progress-container').style.display = 'none';
                
                // Download ya kawaida kwa sasa
                const url = URL.createObjectURL(file);
                const a = document.createElement("a");
                a.href = url;
                a.download = "processed_" + file.name;
                a.click();
            }
        }, 300);
    };
});