"use client"
import { useState } from "react";
import { Plus } from "lucide-react";


function Question({index, question, answer}){
  const [isOpen, setIsOpen] = useState(false);
  return(
    <div className="flex flex-col w-full items-start justify-center">
      <div className="flex flex-col w-full items-start justify-center">
        <div className="flex flex-row justify-between items-center w-full py-6 md:py-10 text-lg md:text-[40px] text-[#FBFAFA]"
            onClick={() => setIsOpen(!isOpen)}>
          <p>{index}. {question}</p>
          <Plus
            className={`w-8 h-8 md:w-12 md:h-12 text-[#57514E] transition-transform duration-300 ${isOpen ? "rotate-45" : "rotate-0"}`}
            onClick={() => setIsOpen(!isOpen)}
          />
        </div>
        <div className={`w-full h-px ${isOpen ? "bg-[#F3805B]" : "bg-[#817B79]"}`}></div>
        {isOpen && (
          <div className="w-full py-6 text-start text-sm md:text-[20px] text-[#817B79] px-5 md:px-10">
            {answer}
          </div>
        )}
      </div>
    </div>
  )
}

export default function Faq() {
  const questions = [
    {question:"What is The Main event ?", answer:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean massa turpis, viverra nec dolor nec, mollis convallis nunc. Donec gravida elit vitae congue pretium. Fusce feugiat libero sed enim imperdiet porttitor."},
    {question:"What is The Main event ?", answer:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean massa turpis, viverra nec dolor nec, mollis convallis nunc. Donec gravida elit vitae congue pretium. Fusce feugiat libero sed enim imperdiet porttitor."},
    {question:"What is The Main event ?", answer:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean massa turpis, viverra nec dolor nec, mollis convallis nunc. Donec gravida elit vitae congue pretium. Fusce feugiat libero sed enim imperdiet porttitor."},
    {question:"What is The Main event ?", answer:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean massa turpis, viverra nec dolor nec, mollis convallis nunc. Donec gravida elit vitae congue pretium. Fusce feugiat libero sed enim imperdiet porttitor."},
  ]
  return (
    <section id="FAQs" className="min-h-screen flex items-center justify-center px-4 text-center bg-[#0A0401]">
      <div className="w-full p-6 md:p-16 flex flex-col justify-center items-start gap-14">
        <p className="text-[#817B79] text-2xl">FAQs</p>
        <div className="w-full">
          {questions.map((item, index) =>(
            <Question key={index}
                      index={index+1}
                      question={item.question}
                      answer={item.answer}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
