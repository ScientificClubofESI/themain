"use client";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
const agendaOfDays = [
  {
    day: "day 01",
    details: [
      {
        detail: "check in",
        time: " 4 PM - 6 PM",
      },
      {
        detail: "opening ceremony & ice breaking",
        time: " 4 PM - 6 PM",
      },
      ,
      {
        detail: "let the hack begin ",
        time: " 4 PM - 6 PM",
      },
      {
        detail: "Dinner break ",
        time: " 4 PM - 6 PM",
      },
    ],
  },
  {
    day: "day 02",
    details: [
      {
        detail: "check in",
        time: " 4 PM - 6 PM",
      },
      {
        detail: "opening ceremony & ice breaking",
        time: " 4 PM - 6 PM",
      },
      ,
      {
        detail: "let the hack begin ",
        time: " 4 PM - 6 PM",
      },
      {
        detail: "Dinner break ",
        time: " 4 PM - 6 PM",
      },
    ],
  },
  {
    day: "day 03",
    details: [
      {
        detail: "check in",
        time: " 4 PM - 6 PM",
      },
      {
        detail: "opening ceremony & ice breaking",
        time: " 4 PM - 6 PM",
      },
      ,
      {
        detail: "let the hack begin ",
        time: " 4 PM - 6 PM",
      },
      {
        detail: "Dinner break ",
        time: " 4 PM - 6 PM",
      },
    ],
  },
];
export default function Agenda() {
  return (
    <section className=" flex  relative bg-black px-10 flex-col gap-10 ">
      <h1 className="text-2xl md:text-3xl capitalize font-light text-ring">
        agenda
      </h1>
      <div className="flex justify-between relative">
        <div className=" flex justify-center w-[40%] items-center">
          {" "}
          <CalendarBookedDates></CalendarBookedDates>
        </div>

        <AgendaDescription></AgendaDescription>
      </div>
    </section>
  );
}

function AgendaDescription() {
  const [SelectedDate, setSelectedDate] = useState(agendaOfDays[0]);
  return (
    <div className="bg-neutral-10 overflow-hidden">
      <div className="absolute bg-[#ED4009] w-130 h-100 bottom-10 -right-10 "></div>
      <div className="bg-neutral-900 w-152 h-106 absolute  -top-10 right-10 py-7 px-6 text-white ">
        <div key={SelectedDate.day} className="mb-3">
          <h2
            key={SelectedDate.day}
            className="text-orange-400 capitalize mb-5"
          >
            {" "}
            // {SelectedDate.day}
          </h2>
          <ul className="flex flex-col gap-6 my-10">
            {SelectedDate.details.map((detailOfday) => {
              return (
                <li
                  key={detailOfday.detail}
                  className="flex justify-between items-center"
                >
                  <p className="text-ring capitalize">{detailOfday.detail}</p>
                  <time className="text-white uppercase">
                    {detailOfday.time}
                  </time>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
function CalendarBookedDates() {
  const [date, setDate] = useState(new Date(new Date().getFullYear(), 5, 25));
  const bookedDates = Array.from(
    { length: 3 },
    (_, i) => new Date(new Date().getFullYear(), 5, 25 + i),
  );
  return (
    <Calendar
      mode="single"
      defaultMonth={date}
      selected={date}
      onSelect={setDate}
      modifiers={{
        booked: bookedDates,
      }}
      modifiersClassNames={{
        booked: "text-orange-600 font-bold ",
      }}
    />
  );
}
