# Nexie AI

## Project info

A powerful AI assistant application built with React, Vite, and Python/Flask.

## How to run this code

**Prerequisites**
- Node.js & npm
- Python 3.8+

**Steps**

1.  **Clone the repository**
    ```sh
    git clone <YOUR_GIT_URL>
    cd <YOUR_PROJECT_NAME>
    ```

2.  **Frontend Setup**
    ```sh
    cd frontend
    npm install
    npm run dev
    ```

3.  **Backend Setup**
    ```sh
    cd backend
    python -m venv venv
    # Windows
    venv\Scripts\activate
    # macOS/Linux
    source venv/bin/activate
    
    pip install -r requirements.txt
    python main.py
    ```

## Technologies

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Python / Flask
- OpenAI API

## Deployment

Build the frontend for production:
```sh
cd frontend
npm run build
```
This generates the `dist` folder which can be served by the backend or a static host.
