export function HeroBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Layer 1 — base white-to-lavender wash */}
      <div className="absolute inset-0 bg-[linear-gradient(105deg,#F7F6FC_0%,#F0EEFA_35%,#E8E2F9_58%,#DCD0F7_75%,#F3F0FC_100%)]" />

      {/* Layer 3 — pale transition geometry that ties the left to the center */}
      <div className="hero-breathe absolute -left-40 top-[4%] hidden h-[82%] w-[50%] -rotate-6 rounded-[48%] bg-[radial-gradient(closest-side,rgba(216,203,247,0.55),rgba(231,224,250,0.14),transparent)] blur-2xl md:block" />
      <div className="absolute inset-y-0 left-[24%] hidden w-[34%] bg-[linear-gradient(115deg,rgba(231,224,250,0.55),rgba(216,203,247,0.22)_55%,transparent)] [clip-path:polygon(32%_0,100%_0,68%_100%,0_100%)] lg:block" />

      {/* Layer 2 — purple bloom spilling into the light side */}
      <div className="hero-glow-purple absolute left-[41%] top-[10%] hidden size-[36rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(137,67,255,0.2)_0%,rgba(112,37,232,0.07)_46%,transparent_74%)] blur-[55px] will-change-transform md:block" />

      {/* Layer 4 — navy / purple right panel */}
      <div
        style={{ left: "max(39.5%, calc(50vw - 176px))" }}
        className="absolute inset-y-0 right-0 hidden xl:block"
      >
        <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,black_5%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,black_5%)]">
          <div className="absolute inset-0 bg-[linear-gradient(112deg,#45318A_0%,#3A2A70_26%,#2C2552_42%,#211F3D_54%,#17162F_100%)]" />

          {/* Electric-purple diagonal surface */}
          <div className="hero-shape-float absolute -left-[16%] top-0 h-full w-[112%] bg-[linear-gradient(148deg,rgba(160,90,255,0.45)_0%,rgba(118,38,238,0.28)_26%,rgba(87,24,201,0.12)_42%,transparent_60%)] [clip-path:polygon(31%_0,100%_0,100%_100%,0_100%,13%_54%)] will-change-transform" />

          {/* Blue-violet accent edge */}
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,rgba(141,183,255,0.42)_38%,rgba(161,106,255,0.32)_62%,transparent_100%)] opacity-60 blur-[2px] [clip-path:polygon(43%_0,46%_0,28%_100%,25%_100%)]" />
        </div>

        {/* Ambient studio lighting on the navy surface */}
        <div
          style={{ animationDelay: "-3s" }}
          className="hero-glow-purple absolute left-[28%] top-[2%] size-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(137,67,255,0.34)_0%,rgba(112,37,232,0.14)_42%,transparent_74%)] blur-[60px] will-change-transform"
        />
        <div
          style={{ animationDelay: "-6s" }}
          className="hero-glow-blue absolute left-[64%] top-[38%] size-[32rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(116,153,255,0.22)_0%,rgba(116,153,255,0.08)_46%,transparent_76%)] blur-[70px] will-change-transform"
        />
      </div>

      {/* Layer 5 — cool blue ambient low in the composition */}
      <div className="hero-glow-blue absolute left-[54%] top-[46%] hidden size-[30rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(116,153,255,0.16)_0%,rgba(116,153,255,0.05)_48%,transparent_78%)] blur-[65px] will-change-transform md:block" />
    </div>
  );
}
