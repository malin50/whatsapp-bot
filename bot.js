const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    }
});

client.on('qr', (qr) => {
    console.log('QR_CODE:' + qr);
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('AI Bot වැඩ!');
});

client.on('message', async (msg) => {
    if (msg.fromMe) return;
    if (msg.isGroup) return;
    try {
        const chat = await msg.getChat();
        await chat.sendStateTyping();
        const prompt = `ඔයා මලින්ගේ WhatsApp assistant. මලින් දැන් busy. එන message එකට සිංහලෙන්, යාලුවෙක් වගේ, කෙටියෙන්, සුහදව reply කරන්න. Emoji 1-2ක් දාන්න. ඔයා AI කෙනෙක් කියලා කියන්න එපා. Message එක: ${msg.body}`;
        const result = await model.generateContent(prompt);
        await msg.reply(result.response.text());
        await chat.clearState();
    } catch (e) {
        await msg.reply('දැන් ටිකක් busy බන්, පස්සේ කතා කරන්නම් 🙏');
    }
});

client.initialize();
