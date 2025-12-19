// src/components/FaqWidget.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X } from "lucide-react";

// Define the FAQ type
type FAQ = {
  id: number;
  q: string;
  a: string;
  keywords: string[];
};

// Fuzzy matching helper (Levenshtein distance)
function levenshtein(a: string, b: string): number {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));
  for (let i = 0; i <= a.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= b.length; j++) matrix[j][0] = j;

  for (let j = 1; j <= b.length; j++) {
    for (let i = 1; i <= a.length; i++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1,     // deletion
        matrix[j - 1][i] + 1,     // insertion
        matrix[j - 1][i - 1] + cost // substitution
      );
    }
  }
  return matrix[b.length][a.length];
}

// Compute similarity score (0–1)
function similarity(str1: string, str2: string): number {
  const longer = str1.length > str2.length ? str1 : str2;
  const shorter = str1.length > str2.length ? str2 : str1;
  if (shorter.length === 0) return 1;
  const editDistance = levenshtein(longer.toLowerCase(), shorter.toLowerCase());
  return (shorter.length - editDistance) / shorter.length;
}

// Extract meaningful words (remove stop words, short noise)
function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'by', 'with',
    'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did',
    'will', 'would', 'could', 'should', 'may', 'might', 'can', 'i', 'you', 'he', 'she', 'it', 'we', 'they'
  ]);
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 2 && !stopWords.has(word));
}

const fetchFaqs = async (): Promise<FAQ[]> => {
  return [
    // Your existing FAQs (keep as-is)
    { id: 1, q: "When was DCCI established?", a: "The Dayak Chamber of Commerce and Industry (DCCI) was formed and registered under the Societies Act, 1966 on 11th January 2003.", keywords: ["established", "founded", "started", "created", "formation", "date", "dcci", "dayak chamber", "chamber"] },
    { id: 2, q: "What is the Vision of DCCI?", a: "To enhance the participation of the ethnic Dayak community in achieving OPCDS 2030, particularly in addressing the challenges faced by the Bumiputera Commercial and Industrial Community (BCIC).", keywords: ["vision", "goal", "aim", "purpose", "mission", "objective", "dcci", "dayak chamber", "what is your vision"] },
    { id: 3, q: "What is the mission of DCCI?", a: "1. Creating self-reliant and sustainable Dayak entrepreneurs through programmes to develop Dayak Bumiputera and Industrial Community (DCIC). 2. Providing and enabling environment for the Dayaks to face the challenges of globalization. 3. Promoting effective participation of disadvantaged Dayaks in the knowledge-based economy. 4. Ensuring employment participation that reflects the ethnic composition of the Dayak minority groups.", keywords: ["mission", "goals", "objectives", "aims", "purpose", "vision", "what do you do", "dcci", "dayak chamber", "activities"] },
    { id: 4, q: "How can I become a member of DCCI?", a: "1. Open to all Dayaks who are Malaysian citizens. 2. Has a registered firm/business/company. 3. Practices and operates a licensed profession registered anywhere in Malaysia. 4. Young entrepreneurs are encouraged to apply. Interested applicants may contact the DCCI Secretariat for further details and application procedures.", keywords: ["member", "membership", "join", "become", "apply", "sign up", "application", "requirements", "eligibility", "dcci", "dayak chamber"] },
    { id: 5, q: "How can I contact DCCI?", a: "You can reach DCCI through the following contact channels: Office: 082 – 425 821, WhatsApp: 014 – 8088097, E-mail: dcci.secretariat@gmail.com. We are available during office hours to assist with any inquiries or bookings.", keywords: ["contact", "phone", "email", "whatsapp", "call", "reach", "get in touch", "office", "number", "address", "location", "dcci", "dayak chamber", "secretariat"] },
    { id: 6, q: "What do you offer?", a: "1. Seminar/Training Room – Suitable for workshops, seminars, training sessions and public talks. 2. Conference Meeting Room – Ideal for formal meetings, small conferences and corporate discussions. 3. Foyer Area available for banquet events; only the space is provided. These spaces are available for rent during DCCI’s operating hours, subject to availability and booking confirmations.", keywords: ["offer", "services", "facilities", "rooms", "space", "rent", "book", "event", "meeting", "conference", "seminar", "training", "banquet", "what do you have", "available", "dcci", "dayak chamber"] },
    { id: 7, q: "What are the operating hours of DCCI?", a: "DCCI is open weekdays (Monday to Friday) from 8.00 AM to 5.00 PM, subject to closure on Sarawak State and National Public Holidays.", keywords: ["hours", "operating", "open", "close", "time", "schedule", "business hours", "when are you open", "working hours", "dcci", "dayak chamber"] },
    { id: 8, q: "Where is the location of DCCI?", a: "Dayak Chamber Tower, Jalan Ong Tiang Swee, 93200 Kuching, Sarawak.", keywords: ["location", "where", "address", "find", "map", "directions", "tower", "jalan ong tiang swee", "kuching", "sarawak", "dcci", "dayak chamber"] },
    { id: 9, q: "How to register?", a: "To register as a member of DCCI, please visit the register page on our website to get the application form and further instructions. Ensure you meet the membership criteria before applying.", keywords: ["register", "membership", "join", "become", "apply", "dcci", "dayak chamber"] },
    {id: 10, q: "When is the next DCCI event?", a: "DCCI regularly hosts seminars, workshops, and networking events. To get the latest schedule:\n\n• Visit our official website's Activities page.",
  keywords: ["event", "events", "next event", "upcoming", "schedule", "calendar", "seminar", "workshop", "training", "meeting", "dcci", "dayak chamber"]
},
  ];
};

export default function FaqWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ sender: "user" | "bot"; text: string }[]>([
    { sender: "bot", text: "Hi! I can help with questions about DCCI — membership, facilities, contact info, and more." },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);

  // Load FAQs on mount
  useEffect(() => {
    fetchFaqs().then(data => {
      setFaqs(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Improved matching function
  const findBestFaq = (userQuestion: string): FAQ | null => {
    if (!userQuestion.trim()) return null;

    const cleanUser = userQuestion.trim().toLowerCase();
    const userKeywords = extractKeywords(cleanUser);

    let bestFaq: FAQ | null = null;
    let bestScore = 0;

    for (const faq of faqs) {
      let score = 0;

      // 1. Question similarity (fuzzy match)
      const qSim = similarity(cleanUser, faq.q.toLowerCase());
      if (qSim > 0.6) score += qSim * 10;

      // 2. Keyword overlap
      const faqKeywords = extractKeywords(faq.keywords.join(' '));
      const overlap = userKeywords.filter(w => faqKeywords.some(kw => 
        kw.includes(w) || w.includes(kw) || similarity(kw, w) > 0.7
      )).length;
      if (overlap > 0) score += overlap * 3;

      // 3. Exact keyword match boost
      for (const kw of faq.keywords) {
        if (cleanUser.includes(kw.toLowerCase())) {
          score += 5;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestFaq = faq;
      }
    }

    // Only return if score is high enough (avoids guessing)
    return bestScore >= 8 ? bestFaq : null;
  };

  const send = () => {
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages(m => [...m, { sender: "user", text: userMsg }]);
    setInput("");

    const match = findBestFaq(userMsg);
    const reply = match
      ? match.a
      : "I can only answer questions about DCCI — membership, facilities, contact info, and operating hours. Please ask something specific!";

    setTimeout(() => {
      setMessages(m => [...m, { sender: "bot", text: reply }]);
    }, 400);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  if (loading) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="w-14 h-14 rounded-full bg-[#4B5043] text-white flex items-center justify-center shadow-lg">
          <Bot size={24} />
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#4B5043] text-white flex items-center justify-center shadow-lg hover:bg-[#3a3e33] transition md:bottom-6 md:right-6"
        aria-label="Open Chat"
      >
        <Bot size={24} />
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-80 max-h-[70vh] flex flex-col bg-white rounded-lg shadow-xl md:bottom-24 md:right-6 sm:w-96">
          <div className="flex items-center justify-between bg-[#4B5043] text-white p-3 rounded-t-lg">
            <span className="font-medium">Mang AI</span>
            <button onClick={() => setOpen(false)} aria-label="Close Chat" className="p-1">
              <X size={20} />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === "bot" ? "" : "justify-end"}`}>
                <div
                    className={`px-3 py-2 rounded-lg max-w-[80%] ${
                      m.sender === "bot" ? "bg-gray-200 text-gray-800" : "bg-[#4B5043] text-white"
                    }`}
                    style={{ whiteSpace: "pre-line" }} // 👈 This renders \n as line breaks
                  >
                    {m.text}
                  </div>
              </div>
            ))}
          </div>

          <div className="p-2 border-t">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={2}
              placeholder="Ask about DCCI membership, facilities, or contact info..."
              className="w-full resize-none border rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-[#4B5043] text-sm"
            />
            <button
              onClick={send}
              className="mt-1 w-full bg-[#4B5043] text-white py-1.5 rounded hover:bg-[#3a3e33] transition text-sm font-medium"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}