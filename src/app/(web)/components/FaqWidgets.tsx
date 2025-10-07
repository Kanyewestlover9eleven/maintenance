// src/components/FaqWidget.tsx
"use client";

import { useState, useRef, useEffect } from "react";
import { Bot, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

// Define the FAQ type
type FAQ = {
  id: number;
  q: string;
  a: string;
};

// Define the message type
type Msg = { sender: "user" | "bot"; text: string };

// Function to fetch FAQs from Strapi (or any API)
const fetchFaqs = async (): Promise<FAQ[]> => {
  // Example API call - replace with your actual Strapi endpoint
  // const response = await fetch('/api/faqs');
  // if (!response.ok) throw new Error('Failed to fetch FAQs');
  // return response.json();

  // Fallback static data based on the PDF
  return [
    { id: 1, q: "When was DCCI established?", a: "The Dayak Chamber of Commerce and Industry (DCCI) was formed and registered under the Societies Act, 1966 on 11th January 2003." },
    { id: 2, q: "What is the Vision of DCCI?", a: "To enhance the participation of the ethnic Dayak community in achieving OPCDS 2030, particularly in addressing the challenges faced by the Bumiputera Commercial and Industrial Community (BCIC)." },
    { id: 3, q: "What is the mission of DCCI?", a: "1. Creating self-reliant and sustainable Dayak entrepreneurs through programmes to develop Dayak Bumiputera and Industrial Community (DCIC). 2. Providing and enabling environment for the Dayaks to face the challenges of globalization. 3. Promoting effective participation of disadvantaged Dayaks in the knowledge-based economy. 4. Ensuring employment participation that reflects the ethnic composition of the Dayak minority groups." },
    { id: 4, q: "How can I become a member of DCCI?", a: "1. Open to all Dayaks who are Malaysian citizens. 2. Has a registered firm/business/company. 3. Practices and operates a licensed profession registered anywhere in Malaysia. 4. Young entrepreneurs are encouraged to apply. Interested applicants may contact the DCCI Secretariat for further details and application procedures." },
    { id: 5, q: "How can I contact DCCI?", a: "You can reach DCCI through the following contact channels: Office: 082 – 425 821, WhatsApp: 014 – 8088097, E-mail: dcci.secretariat@gmail.com. We are available during office hours to assist with any inquiries or bookings." },
    { id: 6, q: "What do you offer?", a: "1. Seminar/Training Room – Suitable for workshops, seminars, training sessions and public talks. 2. Conference Meeting Room – Ideal for formal meetings, small conferences and corporate discussions. 3. Foyer Area available for banquet events; only the space is provided. These spaces are available for rent during DCCI’s operating hours, subject to availability and booking confirmations." },
    { id: 7, q: "What are the operating hours of DCCI?", a: "DCCI is open weekdays (Monday to Friday) from 8.00 AM to 5.00 PM, subject to closure on Sarawak State and National Public Holidays." },
    { id: 8, q: "Where is the location of DCCI?", a: "Dayak Chamber Tower, Jalan Ong Tiang Swee, 93200 Kuching, Sarawak." },
    // Add more FAQs as needed
  ];
};

export default function FaqWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    { sender: "bot", text: "Hi there! Ask me anything about DCCI." },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Fetch FAQs using react-query
  const { data: faqs = [], isLoading, isError } = useQuery<FAQ[]>({
    queryKey: ["faqs"],
    queryFn: fetchFaqs,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Auto-scroll messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Function to find a matching FAQ using fuzzy search
  const findMatchingFaq = (userQuestion: string): FAQ | null => {
    if (!userQuestion.trim() || faqs.length === 0) return null;

    const lowerUserQuestion = userQuestion.toLowerCase();

    // 1. Exact match in question
    const exactMatch = faqs.find(faq => 
      faq.q.toLowerCase().includes(lowerUserQuestion) || 
      lowerUserQuestion.includes(faq.q.toLowerCase())
    );
    if (exactMatch) return exactMatch;

    // 2. Fuzzy search: Find FAQs where any word from the user question appears in the FAQ question
    const userWords = lowerUserQuestion.split(/\s+/).filter(word => word.length > 2); // Filter out short words like "a", "an", "the"
    let bestMatch: FAQ | null = null;
    let maxMatches = 0;

    for (const faq of faqs) {
      const faqQuestionLower = faq.q.toLowerCase();
      let matchCount = 0;

      for (const word of userWords) {
        if (faqQuestionLower.includes(word)) {
          matchCount++;
        }
      }

      if (matchCount > maxMatches) {
        maxMatches = matchCount;
        bestMatch = faq;
      }
    }

    // Return best match if it has at least 2 word matches
    return maxMatches >= 2 ? bestMatch : null;
  };

  const send = () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages((m) => [...m, { sender: "user", text: userMsg }]);
    setInput("");

    // Find matching FAQ
    const match = findMatchingFaq(userMsg);
    const reply = match
      ? match.a
      : "Sorry, I don't have an answer for that. Please check our Contact page for more help.";

    // Simulate thinking delay
    setTimeout(() => {
      setMessages((m) => [...m, { sender: "bot", text: reply }]);
    }, 500);
  };

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  // Show loading state while fetching FAQs
  if (isLoading) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="w-14 h-14 rounded-full bg-[#4B5043] text-white flex items-center justify-center shadow-lg">
          <Bot size={24} />
        </div>
      </div>
    );
  }

  // Show error state if fetching fails
  if (isError) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <div className="w-14 h-14 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg">
          <span>!</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Floating toggle */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="
          fixed bottom-6 right-6 z-50 
          w-14 h-14 rounded-full bg-[#4B5043] 
          text-white flex items-center justify-center 
          shadow-lg hover:bg-[#3a3e33] transition
          md:bottom-6 md:right-6
        "
        aria-label="Open Chat"
      >
        <Bot size={24} />
      </button>

      {/* Chat window */}
      {open && (
        <div
          className="
            fixed bottom-24 right-6 z-50 
            w-80 max-h-[70vh] flex flex-col 
            bg-white rounded-lg shadow-xl
            md:bottom-24 md:right-6
            sm:w-96
          "
        >
          {/* header */}
          <div className="flex items-center justify-between bg-[#4B5043] text-white p-3 rounded-t-lg">
            <span className="font-medium">Mang AI</span>
            <button 
              onClick={() => setOpen(false)} 
              aria-label="Close Chat"
              className="p-1"
            >
              <X size={20} />
            </button>
          </div>

          {/* messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3 space-y-2 bg-gray-50"
          >
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.sender === "bot" ? "" : "justify-end"}`}
              >
                <div
                  className={`
                    px-3 py-2 rounded-lg 
                    ${m.sender === "bot" ? "bg-gray-200 text-gray-800" : "bg-[#4B5043] text-white"}
                    max-w-[70%]
                  `}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          {/* input area */}
          <div className="p-2 border-t">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              rows={2}
              placeholder="Type your question…"
              className="w-full resize-none border rounded-md px-2 py-1 focus:outline-blue-500 text-sm"
            />
            <button
              onClick={send}
              className="mt-1 w-full bg-[#4B5043] text-white py-1 rounded hover:bg-[#3a3e33] transition text-sm"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}