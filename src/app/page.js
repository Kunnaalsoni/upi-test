import Image from "next/image";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <main className="flex flex-col gap-[32px] row-start-2 items-center sm:items-start">
        <h2 className="font-bold text-2xl">Pay 100 rupees now</h2>


        <div className="flex items-center flex-col sm:flex-row">
          <a
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background  hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 sm:w-auto"
            href="upi://pay?pa=yajan.2323@okicici&pn=Guru%20Trading&am=100.00&cu=INR&tn=TEST-001&tr=TEST-001"
            target="_blank"
            rel="noopener noreferrer"
          >
            Pay now
          </a>

        </div>
      </main>

    </div>
  );
}
