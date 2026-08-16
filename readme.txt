Frontend — Save index.html and open it directly in a browser (no build step needed).
Backend — In a new folder, run:
bash

npm init -y
npm install express nodemailer cors dotenv
Then save server.js and .env there. Edit .env with your real email password. For Gmail, use an App Password. Then run:
bash

node server.js
How it works together: The frontend tries POST http://localhost:3000/api/contact and /api/order first. 
If the backend is running, emails are sent directly. If it's not running (e.g., just viewing the HTML file), 
it gracefully falls back to opening the user's email client with a pre-filled mailto: link to sakoho4096@preparmy.com.