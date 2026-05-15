# Note-Genious

**AI-powered note-taking and learning assistant for students and educators**

Note-Genious is an intelligent web application designed to revolutionize how students and teachers manage, organize, and learn from educational materials. Powered by advanced AI technology, it transforms static documents into interactive learning experiences through automated summaries, intelligent quizzes, and audio narration.

## Project Overview

Note-Genious streamlines the learning process by enabling users to upload educational materials (PDFs, Word documents, or text files), automatically generating study aids including comprehensive summaries and practice quizzes. The application features a secure authentication system, role-based user dashboards, and the ability to share notes with peers, making collaborative learning seamless and efficient.

### Target Users
- **Students:** Simplify studying with AI-generated summaries and practice quizzes
- **Teachers:** Create and share educational materials with role-based access control
- **Educators:** Leverage AI to enhance teaching materials and student engagement

## Technology Stack

### Frontend
- **Framework:** React.js 18.x - Dynamic, component-based user interface
- **Styling:** TailwindCSS 3.x - Utility-first CSS framework for responsive design
- **HTTP Client:** Axios - Promise-based HTTP requests
- **Routing:** React Router DOM 6.x - Client-side navigation

### Backend
- **Runtime:** Node.js - JavaScript runtime environment
- **Framework:** Express.js - Lightweight web framework
- **Database:** MongoDB Atlas - Cloud-hosted NoSQL database
- **Authentication:** JWT (JSON Web Tokens) - Secure token-based authentication
- **AI Services:** Groq API - Fast AI model inference for summaries and quizzes
- **Security:** Bcrypt/Bcryptjs - Password hashing and encryption
- **File Processing:** 
  - `pdf-parse` - Extract text from PDF files
  - `mammoth` - Convert DOCX files to readable format
- **File Upload:** Multer - Middleware for handling file uploads
- **Text-to-Speech:** Google TTS API - Generate audio narration
- **Utilities:** Mongoose (ODM), UUID (unique identifiers), CORS

## Core Features

### 1. **User Authentication & Authorization**
   - Secure JWT-based authentication system
   - Password encryption using Bcrypt
   - Role-based access control (students, teachers, admins)
   - Personalized user dashboards

### 2. **Document Upload & Processing**
   - Support for multiple file formats (PDF, DOCX, TXT)
   - Automatic text extraction and processing
   - Secure file storage with UUID-based naming
   - File management and organization

### 3. **AI-Powered Learning Tools**
   - **Intelligent Summaries:** Automatic generation of concise, meaningful summaries using Groq AI
   - **Quiz Generation:** Creation of practice quizzes with multiple-choice questions to reinforce learning
   - **Advanced Quiz Features:** Additional quiz variations for comprehensive assessment
   - **Audio Narration:** Text-to-speech conversion for auditory learning support

### 4. **Collaborative Learning**
   - Share notes and documents with other users
   - View shared materials from peers
   - Collaborative learning environment

### 5. **Role-Based Dashboards**
   - Student Dashboard: Access to personal notes, uploaded materials, and learning progress
   - Teacher Dashboard: Manage class materials, monitor student progress, and share resources
   - Admin Dashboard: System management and user oversight

## Project Structure

```
note-genious/
├── backend/                    # Node.js/Express server
│   ├── src/
│   │   ├── app.js            # Express app configuration
│   │   ├── server.js         # Server entry point
│   │   ├── controllers/      # Route handlers for business logic
│   │   │   ├── authController.js    # Authentication logic
│   │   │   └── noteController.js    # Note operations logic
│   │   ├── middleware/       # Custom middleware functions
│   │   │   ├── auth.js       # Authentication middleware
│   │   │   └── role.js       # Role-based authorization middleware
│   │   ├── models/           # Mongoose database schemas
│   │   │   ├── User.js       # User model with authentication fields
│   │   │   └── Note.js       # Note/Document model
│   │   ├── routes/           # API endpoints
│   │   │   ├── auth.js       # Authentication routes (login, signup)
│   │   │   └── notes.js      # Note management routes
│   │   └── utils/            # Utility functions
│   │       ├── quiz.js       # Quiz generation logic
│   │       ├── quiz2.js      # Alternative quiz generation
│   │       └── voice.js      # Audio narration utilities
│   ├── test/                 # Test files and test data
│   └── package.json          # Backend dependencies
│
├── frontend/                 # React.js client application
│   ├── src/
│   │   ├── App.jsx          # Main React component
│   │   ├── index.js         # React DOM render entry
│   │   ├── tailwind.css     # TailwindCSS imports
│   │   ├── components/      # Reusable UI components
│   │   │   └── Header.jsx   # Navigation header component
│   │   ├── pages/           # Page components
│   │   │   ├── Dashboard.jsx     # User dashboard
│   │   │   ├── Login.jsx         # Login page
│   │   │   ├── Signup.jsx        # User registration
│   │   │   ├── Upload.jsx        # File upload page
│   │   │   ├── QuizPage.jsx      # Quiz interface
│   │   │   └── SharedNote.jsx    # Shared notes view
│   │   ├── assets/          # Static images and media
│   ├── public/              # Static HTML files
│   ├── build/               # Production build output
│   ├── package.json         # Frontend dependencies
│   ├── tailwind.config.js   # TailwindCSS configuration
│   └── postcss.config.js    # PostCSS configuration
│
└── README.md                # Project documentation
```

## Key Functionalities

### For Students
1. Upload study materials (lecture notes, textbooks, articles)
2. Automatically generate summaries to save study time
3. Take AI-generated quizzes to test knowledge
4. Listen to audio narration for reinforced learning
5. View and learn from shared materials from classmates and teachers

### For Teachers
1. Upload course materials and lecture notes
2. Generate learning resources automatically
3. Share course materials with entire classes
4. Track resource usage and student engagement
5. Create structured learning pathways

### For Administrators
1. Manage user accounts and roles
2. Monitor platform activity
3. Manage system configurations
4. Ensure data security and compliance

## Getting Started

### Prerequisites
- **Node.js** v14+ and npm (for backend)
- **MongoDB Atlas** account (cloud database)
- **Groq API key** (for AI features)
- **Google TTS API** credentials (for audio narration)
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

#### Backend Setup
See `backend/README.md` for detailed backend installation and configuration instructions.

#### Frontend Setup
See `frontend/README.md` for detailed frontend installation and configuration instructions.

## Usage

1. **Sign Up:** Create a new account (student or teacher)
2. **Upload Materials:** Add PDF, DOCX, or TXT files
3. **Generate Aids:** Use AI to create summaries and quizzes
4. **Learn:** Use quizzes and audio narration for study
5. **Share:** Collaborate by sharing notes with peers
6. **Review:** Track learning progress on your dashboard

## Development

### Running Locally

**Backend:**
```bash
cd backend
npm install
npm run dev  # Runs with nodemon for auto-reload
```

**Frontend:**
```bash
cd frontend
npm install
npm start    # Starts development server on localhost:3000
```

## Security Features
- JWT-based authentication for secure user sessions
- Password hashing with Bcrypt for data protection
- Role-based access control (RBAC) for authorization
- CORS configuration to prevent unauthorized access
- Secure file upload validation and storage

## Future Enhancements
- Real-time collaboration on documents
- Advanced analytics and learning insights
- Integration with calendar and scheduling
- Mobile application support
- Enhanced AI capabilities for different subjects
- Plagiarism detection for shared content
- Export notes in multiple formats

## Contributing
Contributions are welcome! Please feel free to submit issues and enhancement requests.

## License
This project is open source and available under appropriate licensing terms. 