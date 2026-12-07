
import dotenv from "dotenv";
import connectDB from "../src/config/db.js";
import User from "../src/models/User.js";
import Course from "../src/models/Course.js";
import Quiz from "../src/models/Quiz.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

dotenv.config();
await connectDB();

try {
  const email = "admin@edutribe.local";

  let admin = await User.findOne({ email });

  const hashedPassword = await bcrypt.hash("ChangeMe123!", 12);

  if (!admin) {
    admin = await User.create({
      name: "EDU TRIBE Admin",
      email,
      password: hashedPassword,
      role: "admin",
      isActive: true
    });
    console.log("Admin account created.");
  } else {
    admin.name = "EDU TRIBE Admin";
    admin.password = hashedPassword;
    admin.role = "admin";
    admin.isActive = true;
    await admin.save();
    console.log("Admin password reset successfully.");
  }

  const samples = [
    {
      title: "Mathematics – Foundations",
      description: "Build confidence with numbers, algebra and problem solving.",
      category: "School Education",
      level: "Beginner",
      classLevel: "Class 6–10",
      subject: "Mathematics",
      language: "both",
      instructor: admin._id
    },
    {
      title: "General Science",
      description: "Explore physics, chemistry and biology through everyday examples.",
      category: "School Education",
      level: "Beginner",
      classLevel: "Class 6–10",
      subject: "Science",
      language: "both",
      instructor: admin._id
    },
    {
      title: "APPSC – General Studies",
      description: "A structured foundation for state public service examinations.",
      category: "Competitive Exams",
      level: "Intermediate",
      subject: "General Studies",
      language: "both",
      instructor: admin._id
    },
    {
      title: "Spoken English Skills",
      description: "Practice vocabulary, speaking confidence and communication.",
      category: "Skill Development",
      level: "Beginner",
      subject: "English",
      language: "en",
      instructor: admin._id
    }
  ];

  for (const item of samples) {
    await Course.updateOne(
      { title: item.title },
      { $setOnInsert: item },
      { upsert: true }
    );
  }

  const courses = await Course.find({
    title: { $in: samples.map(item => item.title) }
  });

  const quizData = [
    {
      courseTitle: "Mathematics – Foundations",
      title: "Mathematics Basic Test",
      questions: [
        {
          question: "What is 12 × 8?",
          options: ["86", "96", "108", "88"],
          correctAnswer: 1,
          explanation: "12 multiplied by 8 equals 96."
        },
        {
          question: "What is the square of 9?",
          options: ["18", "72", "81", "99"],
          correctAnswer: 2,
          explanation: "9 × 9 = 81."
        },
        {
          question: "What is 100 divided by 4?",
          options: ["20", "25", "40", "50"],
          correctAnswer: 1,
          explanation: "100 ÷ 4 = 25."
        },
        {
          question: "What is 15 + 27?",
          options: ["32", "40", "42", "45"],
          correctAnswer: 2,
          explanation: "15 + 27 = 42."
        },
        {
          question: "What is 7 × 7?",
          options: ["42", "49", "56", "64"],
          correctAnswer: 1,
          explanation: "7 × 7 = 49."
        }
      ]
    },
    {
      courseTitle: "General Science",
      title: "General Science Basic Test",
      questions: [
        {
          question: "Which planet is known as the Red Planet?",
          options: ["Earth", "Mars", "Venus", "Jupiter"],
          correctAnswer: 1,
          explanation: "Mars appears reddish because of iron oxide on its surface."
        },
        {
          question: "What gas do plants absorb?",
          options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
          correctAnswer: 2,
          explanation: "Plants absorb carbon dioxide during photosynthesis."
        },
        {
          question: "What is the boiling point of water at sea level?",
          options: ["50°C", "75°C", "100°C", "150°C"],
          correctAnswer: 2,
          explanation: "Water boils at approximately 100°C at standard atmospheric pressure."
        },
        {
          question: "Which organ pumps blood?",
          options: ["Lungs", "Heart", "Kidney", "Brain"],
          correctAnswer: 1,
          explanation: "The heart pumps blood throughout the body."
        },
        {
          question: "What is the chemical symbol for oxygen?",
          options: ["O", "Ox", "Og", "On"],
          correctAnswer: 0,
          explanation: "The chemical symbol for oxygen is O."
        }
      ]
    },
    {
      courseTitle: "APPSC – General Studies",
      title: "General Studies Practice Test",
      questions: [
        {
          question: "What is the capital of Andhra Pradesh?",
          options: ["Visakhapatnam", "Amaravati", "Kurnool", "Tirupati"],
          correctAnswer: 1,
          explanation: "Amaravati is the designated capital of Andhra Pradesh."
        },
        {
          question: "Who is known as the Father of the Indian Constitution?",
          options: ["Mahatma Gandhi", "B. R. Ambedkar", "Jawaharlal Nehru", "Sardar Patel"],
          correctAnswer: 1,
          explanation: "Dr. B. R. Ambedkar chaired the Drafting Committee."
        },
        {
          question: "Which is the largest Indian state by area?",
          options: ["Madhya Pradesh", "Maharashtra", "Rajasthan", "Uttar Pradesh"],
          correctAnswer: 2,
          explanation: "Rajasthan is India's largest state by area."
        },
        {
          question: "What is the national animal of India?",
          options: ["Lion", "Elephant", "Bengal Tiger", "Leopard"],
          correctAnswer: 2,
          explanation: "The Bengal Tiger is India's national animal."
        },
        {
          question: "Which institution conducts the UPSC Civil Services Examination?",
          options: ["SSC", "UPSC", "IBPS", "NTA"],
          correctAnswer: 1,
          explanation: "The Union Public Service Commission conducts this examination."
        }
      ]
    },
    {
      courseTitle: "Spoken English Skills",
      title: "English Grammar Practice Test",
      questions: [
        {
          question: "Choose the correct plural of 'Child'.",
          options: ["Childs", "Children", "Childes", "Childrens"],
          correctAnswer: 1,
          explanation: "The plural form of child is children."
        },
        {
          question: "Choose the correct article: ___ apple.",
          options: ["A", "An", "The only", "No article"],
          correctAnswer: 1,
          explanation: "An is used before a vowel sound."
        },
        {
          question: "What is the past tense of 'Go'?",
          options: ["Goed", "Gone", "Went", "Going"],
          correctAnswer: 2,
          explanation: "The simple past tense of go is went."
        },
        {
          question: "Choose the correct sentence.",
          options: [
            "She go to school.",
            "She going school.",
            "She goes to school.",
            "She gone school."
          ],
          correctAnswer: 2,
          explanation: "She goes to school is grammatically correct."
        },
        {
          question: "What is the opposite of 'Happy'?",
          options: ["Joyful", "Sad", "Excited", "Kind"],
          correctAnswer: 1,
          explanation: "Sad is an antonym of happy."
        }
      ]
    }
  ];

  for (const item of quizData) {
    const course = courses.find(c => c.title === item.courseTitle);

    if (!course) {
      console.log("Course not found:", item.courseTitle);
      continue;
    }

    await Quiz.updateOne(
      { course: course._id, title: item.title },
      {
        $set: {
          questions: item.questions,
          durationMinutes: 10,
          published: true
        },
        $setOnInsert: {
          course: course._id,
          title: item.title
        }
      },
      { upsert: true }
    );
  }

  console.log("Seed complete. Courses and sample quizzes added.");
  console.log("Admin:", email, "/ ChangeMe123!");

} catch (error) {
  console.error("Seed failed:", error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}