"use client";
import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect } from "react";

//  SMALL GUIDE : CHANGE THIS TO UPDATE THE AGENDA TO THE CORRESPONDING REAL ONE :)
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
        detail: "midnight break ",
        time: "2AM",
      },
      {
        detail: "breakfast",
        time: "  7 PM - 8 PM",
      },
      ,
      {
        detail: "lunch break ",
        time: " 12 PM - 3 PM",
      },
      {
        detail: "coffe break",
        time: " 5 PM - 6 PM",
      },
      {
        detail: "dinner break",
        time: " 9 PM - 10PM",
      },
    ],
  },
  {
    day: "day 03",
    details: [
      {
        detail: "midnight break",
        time: " 4AM",
      },
      {
        detail: "break fast",
        time: " 7 PM - 8 PM",
      },
      {
        detail: "submissions",
        time: "10AM",
      },
      {
        detail: "presentations",
        time: "11AM - 12PM",
      },
      {
        detail: "lunch break",
        time: "12:30pM - 2PM",
      },
      {
        detail: "lunch break 1",
        time: "12:30pM - 2PM",
      },
      {
        detail: "lunch break 2",
        time: "12:30pM - 2PM",
      },
    ],
  },
];
export default function Agenda() {
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSelectedIndex((prev) => (prev + 1) % agendaOfDays.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const selectedDay = agendaOfDays[selectedIndex];
  return (
    <section id="Agenda" className=" flex  relative py-5 md:py-10 bg-black px-5 md:pr-10 lg:pr-0 md:pl-10 flex-col gap-2 lg:gap-10 ">
      <h1 className="text-2xl md:text-2xl capitalize text-muted-foreground font-light ">
        agenda
      </h1>
      <div className="flex flex-col lg:flex-row justify-between relative">
        <div className=" flex justify-center w-full lg:w-[40%] items-center">
          {" "}
          <CalendarBookedDates
            selectedIndex={selectedIndex}
            setSelectedIndex={setSelectedIndex}
          ></CalendarBookedDates>
        </div>

        <AgendaDescription selectedDay={selectedDay}></AgendaDescription>
      </div>
    </section>
  );
}

function AgendaDescription({ selectedDay }) {
  return (
    <div className="bg-neutral-10  overflow-hidden">
      <div className=" hidden lg:block md:sticky  bg-[#ED4009] w-130 h-110 bottom-10 -right-10 "></div>
      <div className="bg-neutral-900 overflow-y-scroll w-full h-103 md:w-full lg:w-152 lg:h-107 lg:absolute  lg:-top-10 lg:right-10 py-7 px-6 text-white ">
        <div key={selectedDay.day} className="mb-3">
          <h2 key={selectedDay.day} className="text-orange-400 capitalize mb-5">
            {" "}
            // {selectedDay.day}
          </h2>
          <ul className="flex flex-col gap-6 my-10">
            {selectedDay.details.map((detailOfday) => {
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
function CalendarBookedDates({ selectedIndex, setSelectedIndex }) {
  const bookedDates = Array.from(
    { length: 3 },
    (_, i) => new Date(new Date().getFullYear(), 5, 25 + i),
  );
  const [date, setDate] = useState(bookedDates[0]);
  useEffect(() => {
    setDate(bookedDates[selectedIndex]);
  }, [selectedIndex]);
  const handleSelect = (selectedDate) => {
    if (!selectedDate) return;

    setDate(selectedDate);

    const index = bookedDates.findIndex(
      (d) =>
        d.getDate() === selectedDate.getDate() &&
        d.getMonth() === selectedDate.getMonth() &&
        d.getFullYear() === selectedDate.getFullYear(),
    );

    if (index !== -1) {
      setSelectedIndex(index);
    }
  };
  return (
    <div className=" mb-1 md:mb-10">
      <Calendar
        mode="single"
        defaultMonth={date}
        selected={date}
        onSelect={handleSelect}
        modifiers={{
          booked: bookedDates,
        }}
        modifiersClassNames={{
          booked: "text-orange-600 font-bold ",
        }}
      />
    </div>
  );
}
