import React from 'react';

export const FeatureCards: React.FC = () => {
  return (
    <section className="h-[859px] self-stretch relative max-md:h-auto max-md:px-6 max-md:py-12 max-sm:px-4 max-sm:py-8">
      <header className="flex w-[412px] h-[130px] flex-col justify-center shrink-0 text-[#F7F8F8] text-[56px] font-bold leading-[61.6px] tracking-[-1.82px] absolute left-[472px] top-[156px] max-md:w-full max-md:h-auto max-md:relative max-md:text-center max-md:text-4xl max-md:leading-10 max-md:mb-6 max-md:left-0 max-md:top-0 max-sm:text-[28px] max-sm:leading-8">
        <h2>
          Made for modern
          <br />
          product teams
        </h2>
      </header>

      <div className="flex w-[335px] h-[91px] flex-col justify-center shrink-0 text-[#8A8F98] text-[15px] font-bold leading-6 tracking-[-0.165px] absolute left-[976px] top-[189px] max-md:w-full max-md:h-auto max-md:relative max-md:text-center max-md:mb-6 max-md:left-0 max-md:top-0">
        <p>
          Linear is shaped by the practices and principles
          <br />
          that distinguish world-class product teams from
          <br />
          the rest: relentless focus, fast execution, and a<br />
          commitment to the quality of craft.
        </p>
      </div>

      <div className="flex w-[134px] justify-center items-center gap-[3.8px] absolute h-[19px] left-[1221px] top-[261px] max-md:relative max-md:-translate-x-2/4 max-md:mb-12 max-md:left-2/4 max-md:top-0">
        <a href="#" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="w-[114px] h-6 shrink-0 text-[#F7F8F8] text-[15px] font-bold leading-6 tracking-[-0.165px]">
            Make the switch
          </span>
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg" className="switch-arrow" style={{width: '16px', height: '16px', flexShrink: 0}}>
            <path d="M5.63965 11.6897C5.34676 11.9826 5.34676 12.4574 5.63965 12.7503C5.93254 13.0432 6.40742 13.0432 6.70031 12.7503L10.7003 8.7503C10.9907 8.45996 10.9936 7.99011 10.7068 7.69621L6.80417 3.69621C6.5149 3.39973 6.04007 3.39388 5.74359 3.68315C5.44711 3.97241 5.44126 4.44725 5.73052 4.74373L9.11581 8.21348L5.63965 11.6897Z" fill="#F7F8F8"></path>
          </svg>
        </a>
      </div>

      <div className="flex w-[1920px] h-[368px] justify-center items-start gap-2 shrink-0 absolute px-[448px] py-1 left-0 top-[331px] max-md:w-full max-md:h-auto max-md:relative max-md:flex-col max-md:gap-6 max-md:p-0 max-md:left-0 max-md:top-0">
        <article className="flex w-[336px] h-[360px] flex-col justify-center items-center shrink-0 absolute top-1 max-md:w-full max-md:max-w-[400px] max-md:relative max-md:-translate-x-2/4 max-md:left-2/4 max-md:top-0">
          <div className="w-[336px] h-[360px] shrink-0 absolute bg-[#141516] rounded-[30px] left-0 top-0 hover:bg-[#1a1b1c] transition-colors cursor-pointer">
            <div className="w-[336px] h-80 shrink-0 absolute left-0 top-0">
              <div className="w-[336px] h-80 shrink-0 absolute left-0 top-0" />
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/79b469d69292a3bca51e48766ee7316cf0a3022a?width=672"
                alt="Purpose-built for product development"
                className="w-[336px] h-80 shrink-0 absolute left-0 top-0"
              />
            </div>
            <h3 className="flex flex-col justify-center shrink-0 text-[#F7F8F8] text-[21px] font-bold leading-7 tracking-[-0.252px] absolute w-[204px] h-[53px] left-6 top-[273px]">
              Purpose-built for
              <br />
              product development
            </h3>
            <button className="flex w-10 h-10 justify-center items-center shrink-0 backdrop-blur-sm absolute p-[11px] rounded-full border-2 border-solid border-[rgba(255,255,255,0.05)] left-[272px] top-72 hover:border-[rgba(255,255,255,0.1)] transition-colors">
              <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" className="card-icon" style={{width: '18px', height: '18px', flexShrink: 0}}>
                <path d="M10.3438 4.71997C10.3438 4.25398 9.96599 3.87622 9.5 3.87622C9.03401 3.87622 8.65625 4.25398 8.65625 4.71997V8.37622H5C4.53401 8.37622 4.15625 8.75398 4.15625 9.21997C4.15625 9.68596 4.53401 10.0637 5 10.0637H8.65625V13.72C8.65625 14.1859 9.03401 14.5637 9.5 14.5637C9.96599 14.5637 10.3438 14.1859 10.3438 13.72V10.0637H14C14.466 10.0637 14.8438 9.68596 14.8438 9.21997C14.8438 8.75398 14.466 8.37622 14 8.37622H10.3438V4.71997Z" fill="#62666D"></path>
              </svg>
            </button>
          </div>
        </article>

        <article className="flex w-[336px] h-[360px] flex-col justify-center items-center shrink-0 absolute top-1 max-md:w-full max-md:max-w-[400px] max-md:relative max-md:-translate-x-2/4 max-md:left-2/4 max-md:top-0">
          <div className="w-[336px] h-[360px] shrink-0 absolute bg-[#141516] rounded-[30px] left-0 top-0 hover:bg-[#1a1b1c] transition-colors cursor-pointer">
            <div className="w-[336px] h-80 shrink-0 absolute left-0 top-0">
              <div className="w-[336px] h-80 shrink-0 absolute left-0 top-0" />
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/e094b37a05fcb271019b33021134413be65c33ce?width=672"
                alt="Designed to move fast"
                className="w-[336px] h-80 shrink-0 absolute left-0 top-0"
              />
            </div>
            <h3 className="shrink-0 text-[#F7F8F8] text-[21px] font-bold leading-7 tracking-[-0.252px] absolute w-[213px] h-[25px] left-6 top-[301px]">
              Designed to move fast
            </h3>
            <button className="flex w-10 h-10 justify-center items-center shrink-0 backdrop-blur-sm absolute p-[11px] rounded-full border-2 border-solid border-[rgba(255,255,255,0.05)] left-[272px] top-72 hover:border-[rgba(255,255,255,0.1)] transition-colors">
              <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" className="card-icon" style={{width: '18px', height: '18px', flexShrink: 0}}>
                <path d="M10.3438 4.71997C10.3438 4.25398 9.96599 3.87622 9.5 3.87622C9.03401 3.87622 8.65625 4.25398 8.65625 4.71997V8.37622H5C4.53401 8.37622 4.15625 8.75398 4.15625 9.21997C4.15625 9.68596 4.53401 10.0637 5 10.0637H8.65625V13.72C8.65625 14.1859 9.03401 14.5637 9.5 14.5637C9.96599 14.5637 10.3438 14.1859 10.3438 13.72V10.0637H14C14.466 10.0637 14.8438 9.68596 14.8438 9.21997C14.8438 8.75398 14.466 8.37622 14 8.37622H10.3438V4.71997Z" fill="#62666D"></path>
              </svg>
            </button>
          </div>
        </article>

        <article className="flex w-[336px] h-[360px] flex-col justify-center items-center shrink-0 absolute top-1 max-md:w-full max-md:max-w-[400px] max-md:relative max-md:-translate-x-2/4 max-md:left-2/4 max-md:top-0">
          <div className="w-[336px] h-[360px] shrink-0 absolute bg-[#141516] rounded-[30px] left-0 top-0 hover:bg-[#1a1b1c] transition-colors cursor-pointer">
            <div className="w-[336px] h-80 shrink-0 absolute left-0 top-0">
              <div className="w-[336px] h-80 shrink-0 absolute left-0 top-0" />
              <img
                src="https://api.builder.io/api/v1/image/assets/TEMP/3ccd283bdf141d8eebbee75de92b8721c1a4f337?width=672"
                alt="Crafted to perfection"
                className="w-[336px] h-80 shrink-0 absolute left-0 top-0"
              />
            </div>
            <h3 className="shrink-0 text-[#F7F8F8] text-[21px] font-bold leading-7 tracking-[-0.252px] absolute w-[213px] h-[25px] left-6 top-[301px]">
              Crafted to perfection
            </h3>
            <button className="flex w-10 h-10 justify-center items-center shrink-0 backdrop-blur-sm absolute p-[11px] rounded-full border-2 border-solid border-[rgba(255,255,255,0.05)] left-[272px] top-72 hover:border-[rgba(255,255,255,0.1)] transition-colors">
              <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" className="card-icon" style={{width: '18px', height: '18px', flexShrink: 0}}>
                <path d="M10.3438 4.71997C10.3438 4.25398 9.96599 3.87622 9.5 3.87622C9.03401 3.87622 8.65625 4.25398 8.65625 4.71997V8.37622H5C4.53401 8.37622 4.15625 8.75398 4.15625 9.21997C4.15625 9.68596 4.53401 10.0637 5 10.0637H8.65625V13.72C8.65625 14.1859 9.03401 14.5637 9.5 14.5637C9.96599 14.5637 10.3438 14.1859 10.3438 13.72V10.0637H14C14.466 10.0637 14.8438 9.68596 14.8438 9.21997C14.8438 8.75398 14.466 8.37622 14 8.37622H10.3438V4.71997Z" fill="#62666D"></path>
              </svg>
            </button>
          </div>
        </article>
      </div>
    </section>
  );
};
