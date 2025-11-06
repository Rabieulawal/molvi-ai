# Molvi AI 

Molvi AI is a comprehensive, AI-powered Islamic knowledge application designed to be a modern digital companion for Muslims. It provides a suite of tools including an AI chatbot for Islamic queries, a full-featured Quran explorer, a Hadith search engine, a Dua library, and various other utilities.

The backend is built with Node.js and Express, using Supabase for the database and authentication, and is optimized for serverless deployment on Vercel.

## ✨ Features

- **AI Islamic Chatbot**: Get answers to your Islamic questions from a variety of leading AI models.
- **Quran Explorer**: Read, search, and listen to the Holy Quran with translations.
- **Hadith Search**: Look up Hadiths from major collections by number.
- **Dua Library**: A curated collection of essential Duas for daily life.
- **Prayer Times & Qibla**: Accurate prayer timings and Qibla direction for any city.
- **Islamic Tools**: Includes a Tasbih counter, Zakat calculator, and Halal food ingredient checker.
- **Secure Admin Panel**: A simple, token-protected dashboard for managing content.

## 🚀 Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel (Serverless Functions)
- **Frontend**: Vanilla JavaScript, HTML, CSS (served by the Express backend)

---

## 🌐 Deploying to Vercel

Follow these steps to deploy your own instance of Molvi AI.

### 1. Set Up Supabase

1.  **Create a Supabase Project**: Go to [supabase.com](https://supabase.com) and create a new project.
2.  **Get API Keys**: In your project dashboard, go to `Project Settings` > `API`. You will need the **Project URL**, the `anon` **public key**, and the `service_role` **secret key**.
3.  **Run the Database Migration**:
    *   Go to the `SQL Editor` in your Supabase dashboard.
    *   Click `+ New query`.
    *   Copy the entire content from the `/supabase/migrations/create_content_tables.sql` file in this repository.
    *   Paste the content into the SQL editor and click `RUN`. This will create all the necessary tables and security policies.

### 2. Fork the Repository

Fork this repository to your own GitHub account. Vercel will connect to this fork.

### 3. Deploy on Vercel

1.  **Create a Vercel Project**: Go to [vercel.com](https://vercel.com) and sign up or log in.
2.  **Import Git Repository**: On your dashboard, click `Add New...` > `Project`. Import the repository you just forked.
3.  **Configure Environment Variables**:
    *   During the import process, expand the `Environment Variables` section.
    *   Copy the variable names from the `.env.example` file in this repository.
    *   Paste the corresponding values you obtained from your Supabase project and set your desired admin credentials.
4.  **Deploy**: Click the `Deploy` button. Vercel will automatically build and deploy the application. Once complete, you can visit your live URL.

---

## 💻 Local Development

To run the application on your local machine:

1.  **Clone the repository**:
    ```bash
    git clone <your-fork-url>
    cd molvi-ai
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up environment variables**:
    *   Create a new file named `.env` in the root of the project.
    *   Copy the contents of `.env.example` into your new `.env` file.
    *   Fill in the values with your Supabase keys and admin credentials.

4.  **Run the server**:
    ```bash
    npm start
    ```
    The application will be available at `http://localhost:5000`.
