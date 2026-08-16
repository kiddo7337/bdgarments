// ============================================
// ThreadHaus Email Backend
// ============================================
// Run: npm install express nodemailer cors dotenv
// Then: node server.js
// ============================================

require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Email transporter configuration
// For Gmail: create an App Password at https://myaccount.google.com/apppasswords
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.preparmy.com',
    port: parseInt(process.env.EMAIL_PORT) || 465,
    secure: true,
    auth: {
        user: process.env.EMAIL_USER || 'sakoho4096@preparmy.com',
        pass: process.env.EMAIL_PASS || 'YOUR_APP_PASSWORD_HERE'
    }
});

// Verify transporter on startup
transporter.verify((err, success) => {
    if (err) {
        console.error('Email transporter error:', err.message);
        console.log('Make sure your EMAIL_HOST, EMAIL_PORT, EMAIL_USER, and EMAIL_PASS are correct in .env');
    } else {
        console.log('Email server is ready to send messages');
    }
});

// ---- Contact Form Endpoint ----
app.post('/api/contact', async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !email || !subject || !message) {
            return res.status(400).json({ success: false, error: 'All fields are required' });
        }

        await transporter.sendMail({
            from: `"ThreadHaus Website" <${process.env.EMAIL_USER || 'sakoho4096@preparmy.com'}>`,
            to: 'sakoho4096@preparmy.com',
            replyTo: email,
            subject: `[Contact Form] ${subject}`,
            html: `
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #FAF5F0; border-radius: 12px; overflow: hidden;">
                    <div style="background: #1A1714; padding: 24px 32px;">
                        <h1 style="color: #C06030; margin: 0; font-size: 22px;">New Contact Message</h1>
                    </div>
                    <div style="padding: 32px;">
                        <table style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td style="padding: 12px 0; border-bottom: 1px solid #E5DAD0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; width: 120px;">Name</td>
                                <td style="padding: 12px 0; border-bottom: 1px solid #E5DAD0; font-weight: 600;">${name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 12px 0; border-bottom: 1px solid #E5DAD0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Email</td>
                                <td style="padding: 12px 0; border-bottom: 1px solid #E5DAD0;"><a href="mailto:${email}" style="color: #C06030; text-decoration: none;">${email}</a></td>
                            </tr>
                            <tr>
                                <td style="padding: 12px 0; border-bottom: 1px solid #E5DAD0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Subject</td>
                                <td style="padding: 12px 0; border-bottom: 1px solid #E5DAD0; font-weight: 600;">${subject}</td>
                            </tr>
                            <tr>
                                <td style="padding: 12px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; vertical-align: top;">Message</td>
                                <td style="padding: 12px 0; line-height: 1.7; white-space: pre-wrap;">${message}</td>
                            </tr>
                        </table>
                    </div>
                    <div style="background: #F0E8DF; padding: 16px 32px; text-align: center; font-size: 12px; color: #9B9590;">
                        Sent from ThreadHaus Contact Form
                    </div>
                </div>
            `
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Contact email error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ---- Order Endpoint ----
app.post('/api/order', async (req, res) => {
    try {
        const { customer, items, subtotal, total, shipping } = req.body;

        if (!customer || !items || items.length === 0) {
            return res.status(400).json({ success: false, error: 'Invalid order data' });
        }

        const itemsHtml = items.map(item => `
            <tr>
                <td style="padding: 12px 16px; border-bottom: 1px solid #E5DAD0;">
                    <strong>${item.name}</strong><br>
                    <span style="font-size: 12px; color: #9B9590;">Size: ${item.size}</span>
                </td>
                <td style="padding: 12px 16px; border-bottom: 1px solid #E5DAD0; text-align: center;">${item.quantity}</td>
                <td style="padding: 12px 16px; border-bottom: 1px solid #E5DAD0; text-align: right; font-weight: 600;">$${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `).join('');

        await transporter.sendMail({
            from: `"ThreadHaus Orders" <${process.env.EMAIL_USER || 'sakoho4096@preparmy.com'}>`,
            to: 'sakoho4096@preparmy.com',
            replyTo: customer.email,
            subject: `[NEW ORDER] #${Date.now().toString(36).toUpperCase()} from ${customer.name}`,
            html: `
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #FAF5F0; border-radius: 12px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #1A1714, #2D2A26); padding: 28px 32px;">
                        <h1 style="color: #C06030; margin: 0 0 4px 0; font-size: 24px;">New Order Received</h1>
                        <p style="color: #9B9590; margin: 0; font-size: 13px;">Order #${Date.now().toString(36).toUpperCase()} &mdash; ${new Date().toLocaleString()}</p>
                    </div>

                    <div style="padding: 32px;">
                        <h2 style="font-size: 16px; color: #1A1714; margin: 0 0 16px 0; padding-bottom: 8px; border-bottom: 2px solid #C06030; display: inline-block;">Customer Details</h2>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; width: 130px;">Full Name</td>
                                <td style="padding: 8px 0; font-weight: 600;">${customer.name}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Email</td>
                                <td style="padding: 8px 0;"><a href="mailto:${customer.email}" style="color: #C06030; text-decoration: none;">${customer.email}</a></td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Phone</td>
                                <td style="padding: 8px 0;">${customer.phone}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Address</td>
                                <td style="padding: 8px 0;">${customer.street}<br>${customer.city}, ${customer.state} ${customer.zip}<br>${customer.country}</td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Shipping</td>
                                <td style="padding: 8px 0;"><span style="background: #C06030; color: white; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;">${shipping.type}</span></td>
                            </tr>
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em;">Payment</td>
                                <td style="padding: 8px 0; font-weight: 600; text-transform: capitalize;">${customer.payment === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}</td>
                            </tr>
                            ${customer.notes ? `
                            <tr>
                                <td style="padding: 8px 0; color: #6B6560; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; vertical-align: top;">Notes</td>
                                <td style="padding: 8px 0; font-style: italic; color: #6B6560;">${customer.notes}</td>
                            </tr>` : ''}
                        </table>

                        <h2 style="font-size: 16px; color: #1A1714; margin: 0 0 16px 0; padding-bottom: 8px; border-bottom: 2px solid #C06030; display: inline-block;">Order Items</h2>
                        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; background: white; border-radius: 8px; overflow: hidden;">
                            <thead>
                                <tr style="background: #F0E8DF;">
                                    <th style="padding: 12px 16px; text-align: left; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6B6560;">Item</th>
                                    <th style="padding: 12px 16px; text-align: center; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6B6560;">Qty</th>
                                    <th style="padding: 12px 16px; text-align: right; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6B6560;">Price</th>
                                </tr>
                            </thead>
                            <tbody>${itemsHtml}</tbody>
                        </table>

                        <div style="background: white; border-radius: 8px; padding: 20px; border: 1px solid #E5DAD0;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; color: #6B6560;">
                                <span>Subtotal</span><span>$${subtotal.toFixed(2)}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 12px; color: #6B6560;">
                                <span>Shipping (${shipping.type})</span><span>${shipping.cost === 0 ? 'Free' : '$' + shipping.cost.toFixed(2)}</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; padding-top: 12px; border-top: 2px solid #1A1714; font-size: 20px; font-weight: 700;">
                                <span>Total</span><span style="color: #C06030;">$${total.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <div style="background: #F0E8DF; padding: 16px 32px; text-align: center; font-size: 12px; color: #9B9590;">
                        ThreadHaus Order System &mdash; ${new Date().toISOString()}
                    </div>
                </div>
            `
        });

        res.json({ success: true });
    } catch (error) {
        console.error('Order email error:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`ThreadHaus email server running on port ${PORT}`);
    console.log(`Endpoints:`);
    console.log(`  POST http://localhost:${PORT}/api/contact`);
    console.log(`  POST http://localhost:${PORT}/api/order`);
    console.log(`  GET  http://localhost:${PORT}/api/health`);
});