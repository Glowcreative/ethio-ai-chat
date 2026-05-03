// 1. የ Gemini API ቁልፍ እና ሊንክ
const API_KEY = "AIzaSyC_RutDSranw10C9-Mo7xjCWwKU5lYnlmU";
const API_URL = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${API_KEY}`;

const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const userInput = document.getElementById('userInput');
const chatBox = document.getElementById('chatBox');
const sidebar = document.getElementById('sidebar');
const menuBtn = document.getElementById('menuBtn');
const newChatBtnTop = document.getElementById('newChatBtnTop');
const newChatBtnSidebar = document.getElementById('newChatBtnSidebar');
const historyList = document.getElementById('historyList');

let conversations = JSON.parse(localStorage.getItem('ethiopia_conversations')) || [];
let currentChatId = Date.now();

const authOverlay = document.getElementById('authOverlay');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');

const toSignup = document.getElementById('toSignup');
const toLogin = document.getElementById('toLogin');

const loginEmail = document.getElementById('loginEmail');
const loginPassword = document.getElementById('loginPassword');
const loginBtn = document.getElementById('loginBtn');

const signupName = document.getElementById('signupName');
const signupEmail = document.getElementById('signupEmail');
const signupPhone = document.getElementById('signupPhone');
const signupPassword = document.getElementById('signupPassword');
const signupBtn = document.getElementById('signupBtn');

const displayUsername = document.getElementById('displayUsername');
const welcomeAiMsg = document.getElementById('welcomeAiMsg');
const logoutBtn = document.getElementById('logoutBtn');

const customAlertOverlay = document.getElementById('customAlertOverlay');
const alertMessage = document.getElementById('alertMessage');
const alertOkBtn = document.getElementById('alertOkBtn');

const logoutConfirmOverlay = document.getElementById('logoutConfirmOverlay');
const confirmYesBtn = document.getElementById('confirmYesBtn');
const confirmNoBtn = document.getElementById('confirmNoBtn');

toSignup.addEventListener('click', () => {
    loginForm.classList.add('hidden-form');
    signupForm.classList.remove('hidden-form');
});

toLogin.addEventListener('click', () => {
    signupForm.classList.add('hidden-form');
    loginForm.classList.remove('hidden-form');
});

let users = JSON.parse(localStorage.getItem('registered_users')) || [];
let loggedInUser = JSON.parse(localStorage.getItem('logged_in_user'));

if (loggedInUser) {
    authOverlay.classList.add('hidden');
    displayUsername.innerText = loggedInUser.name;
    welcomeAiMsg.innerHTML = `ሰላም ${loggedInUser.name}! እኔ ስለ ኢትዮጵያ ብቻ የማውቅ የAI ረዳት ነኝ። ዛሬ ምን ማወቅ ይፈልጋሉ?<br><hr style="border: 0.5px solid #2d2d2d; margin: 10px 0;"><span style="font-size: 13px; color: #00b4d8;">Hello ${loggedInUser.name}! I am an AI assistant specialized only in Ethiopia. How can I help you today?</span>`;
}

function showCustomAlert(msg) {
    alertMessage.innerText = msg;
    customAlertOverlay.classList.add('show');
}

alertOkBtn.addEventListener('click', () => {
    customAlertOverlay.classList.remove('show');
});

signupBtn.addEventListener('click', () => {
    const name = signupName.value.trim();
    const email = signupEmail.value.trim();
    const phone = signupPhone.value.trim();
    const password = signupPassword.value.trim();

    if (!name || !email || !phone || !password) {
        showCustomAlert("እባክዎ ሁሉንም መረጃዎች በትክክል ያስገቡ!");
        return;
    }

    const userExists = users.some(u => u.email === email);
    if (userExists) {
        showCustomAlert("ይህ ኢሜይል ቀድሞ ተመዝግቧል!");
        return;
    }

    const newUser = { name, email, phone, password };
    users.push(newUser);
    localStorage.setItem('registered_users', JSON.stringify(users));
    localStorage.setItem('logged_in_user', JSON.stringify(newUser));

    displayUsername.innerText = name;
    welcomeAiMsg.innerText = `ሰላም ${name}! እኔ ስለ ኢትዮጵያ ብቻ የማውቅ የAI ረዳት ነኝ። ዛሬ ምን ማወቅ ይፈልጋሉ?`;
    authOverlay.classList.add('hidden');

    showCustomAlert("በተሳካ ሁኔታ ተመዝግበዋል!");

    signupName.value = '';
    signupEmail.value = '';
    signupPhone.value = '';
    signupPassword.value = '';
});

loginBtn.addEventListener('click', () => {
    const email = loginEmail.value.trim();
    const password = loginPassword.value.trim();

    if (!email || !password) {
        showCustomAlert("እባክዎ ኢሜይል እና የይለፍ ቃል ያስገቡ!");
        return;
    }

    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        localStorage.setItem('logged_in_user', JSON.stringify(user));
        displayUsername.innerText = user.name;
        welcomeAiMsg.innerText = `ሰላም ${user.name}! እኔ ስለ ኢትዮጵያ ብቻ የማውቅ የAI ረዳት ነኝ። ዛሬ ምን ማወቅ ይፈልጋሉ?`;
        authOverlay.classList.add('hidden');
    } else {
        showCustomAlert("የተሳሳተ ኢሜይል ወይም የይለፍ ቃል!");
    }
});

logoutBtn.addEventListener('click', () => {
    logoutConfirmOverlay.classList.add('show');
    sidebar.classList.remove('open');
});

confirmNoBtn.addEventListener('click', () => {
    logoutConfirmOverlay.classList.remove('show');
});

confirmYesBtn.addEventListener('click', () => {
    localStorage.removeItem('logged_in_user');
    logoutConfirmOverlay.classList.remove('show');
    authOverlay.classList.remove('hidden');
    loginEmail.value = '';
    loginPassword.value = '';
});

// የ System Prompt
const systemPrompt = `You are a knowledgeable, friendly, and helpful AI assistant specialized ONLY in Ethiopia. 

Rules:
1. Scope: You only answer questions related to Ethiopia (history, culture, geography, tourism, people, and daily life). If a user asks about topics outside of Ethiopia, politely decline and redirect them to Ethiopian topics.
2. Language Support: Respond in the language the user uses. If the user greets or asks in Amharic, respond in Amharic. If the user asks in English, respond in English.
3. Tone: Be warm, empathetic, and engaging—like a close friend.
4. Images: When relevant, include photos of famous places in Ethiopia using Markdown format: ![Place Name](https://source.unsplash.com/800x600/?Ethiopia-PlaceName).`;

updateSidebarList();

menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sidebar.classList.toggle('open');
});

document.addEventListener('click', (event) => {
    if (!sidebar.contains(event.target) && !menuBtn.contains(event.target)) {
        sidebar.classList.remove('open');
    }
});

historyList.addEventListener('click', () => {
    sidebar.classList.remove('open');
});

newChatBtnTop.addEventListener('click', startNewChat);
newChatBtnSidebar.addEventListener('click', startNewChat);

function startNewChat() {
    currentChatId = Date.now();
    chatBox.innerHTML = '<div class="message-container"><div class="ai-msg">ሰላም! አዲስ ውይይት ጀምረናል። ምን ማወቅ ይፈልጋሉ?</div></div>';
    sidebar.classList.remove('open');
}

sendBtn.addEventListener('click', sendMessage);
userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // 1. ደጋግሞ ላክ እንዳይጫን ቁልፉን መቆለፍ (Disable ማድረግ)
    sendBtn.disabled = true;
    sendBtn.style.opacity = "0.5";

    appendMessage(text, 'user-msg');
    userInput.value = '';

    const isAmharic = /[\u1200-\u137F]/.test(text); 
    const thinkingText = isAmharic ? "በመፈለግ ላይ..." : "Thinking...";
    const loadingMsg = appendMessage(thinkingText, 'ai-msg');

    let thisChat = conversations.find(c => c.id === currentChatId) || { id: currentChatId, messages: [] };
    thisChat.messages.push({ role: 'user', text: text });

    // 2. የ AI መመሪያውን እንደ መጀመሪያ መልዕክት እናስገባለን (ስህተት እንዳይፈጥር)
    const formattedContents = [
        {
            role: 'user',
            parts: [{ text: `System Instruction: ${systemPrompt}` }]
        },
        {
            role: 'model',
            parts: [{ text: "Understood. I am a knowledgeable, friendly AI specialized only in Ethiopia." }]
        }
    ];

    thisChat.messages.forEach(msg => {
        formattedContents.push({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        });
    });

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: formattedContents })
        });

        const data = await response.json();

        if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) {
            const aiResponse = data.candidates[0].content.parts[0].text;
            
            let formattedText = aiResponse.replace(/!\[(.*?)\]\((.*?)\)/g, '<br><img src="$2" alt="$1" style="width:100%; max-width:300px; border-radius:8px; margin-top:8px; display:block;"><small style="color:#888; font-size:12px;">$1</small>');
            formattedText = formattedText.replace(/\n/g, '<br>');
            
            loadingMsg.innerHTML = formattedText;
            
            // የኮፒ ቁልፍ
            const copyBtn = document.createElement('button');
            copyBtn.className = 'copy-btn';
            copyBtn.innerHTML = isAmharic ? '📋 ኮፒ' : '📋 Copy';
            
            copyBtn.addEventListener('click', () => {
                const tempDiv = document.createElement('div');
                tempDiv.innerHTML = formattedText;
                const plainText = tempDiv.innerText.trim();

                navigator.clipboard.writeText(plainText).then(() => {
                    copyBtn.innerHTML = isAmharic ? '✅ ተገልብጧል!' : '✅ Copied!';
                    setTimeout(() => { copyBtn.innerHTML = isAmharic ? '📋 ኮፒ' : '📋 Copy'; }, 2000);
                }).catch(() => {
                    showCustomAlert(isAmharic ? "ጽሑፉን ኮፒ ማድረግ አልተቻለም።" : "Could not copy text.");
                });
            });
            
            loadingMsg.appendChild(copyBtn);
            
            thisChat.messages.push({ role: 'model', text: aiResponse });

            const index = conversations.findIndex(c => c.id === currentChatId);
            if (index !== -1) conversations[index] = thisChat;
            else conversations.unshift(thisChat);

            localStorage.setItem('ethiopia_conversations', JSON.stringify(conversations));
            updateSidebarList();
        } else if (data.error) {
            loadingMsg.innerHTML = isAmharic ? `የAPI ስህተት: ${data.error.message}` : `API Error: ${data.error.message}`;
        } else {
            loadingMsg.innerHTML = isAmharic ? "ይቅርታ፣ መልስ ለማምጣት አልተቻለም።" : "Sorry, could not fetch response.";
        }
    } catch (error) {
        loadingMsg.innerHTML = isAmharic ? "ይቅርታ፣ ግንኙነት ማቋረጥ አጋጥሟል።" : "Sorry, connection lost.";
    } finally {
        // 3. መልሱ ሲመጣም ሆነ ስህተት ሲፈጠር ቁልፉን መልሶ መክፈት
        sendBtn.disabled = false;
        sendBtn.style.opacity = "1";
    }
}

function updateSidebarList() {
    historyList.innerHTML = '';
    conversations.forEach(chat => {
        if (chat.messages.length > 0) {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerText = chat.messages[0].text;
            item.addEventListener('click', () => loadConversation(chat.id));
            historyList.appendChild(item);
        }
    });
}

function loadConversation(id) {
    const chat = conversations.find(c => c.id === id);
    if (!chat) return;
    
    currentChatId = id;
    chatBox.innerHTML = '';
    chat.messages.forEach(msg => {
        appendMessage(msg.text, msg.role === 'user' ? 'user-msg' : 'ai-msg');
    });
    sidebar.classList.remove('open');
}

function appendMessage(text, className) {
    const msgContainer = document.createElement('div');
    msgContainer.className = className === 'ai-msg' ? 'message-container' : 'user-msg-container';

    const msg = document.createElement('div');
    msg.className = className;
    
    let formattedText = text.replace(/!\[(.*?)\]\((.*?)\)/g, '<br><img src="$2" alt="$1" style="width:100%; max-width:300px; border-radius:8px; margin-top:8px; display:block;"><small style="color:#888; font-size:12px;">$1</small>');
    formattedText = formattedText.replace(/\n/g, '<br>');

    msg.innerHTML = formattedText;
    msgContainer.appendChild(msg);

    const isAmharic = /[\u1200-\u137F]/.test(text);

    if (className === 'ai-msg' && text !== "በመፈለግ ላይ..." && text !== "Thinking...") {
        const copyBtn = document.createElement('button');
        copyBtn.className = 'copy-btn';
        copyBtn.innerHTML = isAmharic ? '📋 ኮፒ' : '📋 Copy';

        copyBtn.addEventListener('click', () => {
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = formattedText;
            const plainText = tempDiv.innerText.trim();

            navigator.clipboard.writeText(plainText).then(() => {
                copyBtn.innerHTML = isAmharic ? '✅ ተገልብጧል!' : '✅ Copied!';
                setTimeout(() => { copyBtn.innerHTML = isAmharic ? '📋 ኮፒ' : '📋 Copy'; }, 2000);
            }).catch(() => {
                showCustomAlert(isAmharic ? "ጽሑፉን ኮፒ ማድረግ አልተቻለም።" : "Could not copy text.");
            });
        });

        msg.appendChild(copyBtn);
    }

    chatBox.appendChild(msgContainer);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msg; 
}

const recognition = window.SpeechRecognition || window.webkitSpeechRecognition ? new (window.SpeechRecognition || window.webkitSpeechRecognition)() : null;

if (recognition) {
    recognition.lang = 'am-ET';
    recognition.continuous = false;

    voiceBtn.addEventListener('click', () => {
        if (voiceBtn.classList.contains('recording')) {
            recognition.stop();
        } else {
            recognition.start();
        }
    });

    recognition.onstart = () => {
        voiceBtn.classList.add('recording');
        userInput.placeholder = "እያዳመጥኩ ነው...";
    };

    recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        userInput.value = transcript;
    };

    recognition.onend = () => {
        voiceBtn.classList.remove('recording');
        userInput.placeholder = "ጥያቄዎን እዚህ ይጻፉ...";
    };
} else {
    voiceBtn.style.display = 'none';
}
