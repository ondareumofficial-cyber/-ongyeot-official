import { SKILLS } from "@/lib/constants";

export function SkillSection() {
  return (
    <section id="skill" role="tabpanel" aria-labelledby="tab-skill" className="tab-panel">
      <p className="kicker">Capability</p>
      <h2 className="mt-6 max-w-3xl text-3xl font-medium leading-snug tracking-tight md:text-4xl">
        현장을 이해한 뒤에 기술 구조를 짭니다.
      </h2>
      <p className="mt-5 max-w-2xl text-[#374151]">세 가지를 중심으로 일합니다.</p>
      <ol className="mt-12 border-b border-[#e7e5e4]">
        {SKILLS.map((skill) => (
          <li key={skill.index} className="grid gap-4 border-t border-[#e7e5e4] py-10 md:grid-cols-[5rem_minmax(0,1fr)] md:gap-8">
            <span className="text-3xl font-medium leading-none tracking-tight">{skill.index}</span>
            <div>
              <h3 className="text-xl font-medium leading-snug tracking-tight md:text-2xl">{skill.title}</h3>
              <p className="mt-4 max-w-2xl text-[#374151]">{skill.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
