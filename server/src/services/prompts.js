const clip = (text, max = 6000) => (text.length > max ? `${text.slice(0, max)}...` : text);

function analysisMessages({ company, role, jobDescription }) {
  return [
    {
      role: 'system',
      content:
        'You are a practical career coach helping a student or early-career engineer. ' +
        'Respond with ONLY a JSON object using exactly these keys: ' +
        '"summary" (string, max 60 words), ' +
        '"keySkills" (array of up to 8 short strings), ' +
        '"interviewQuestions" (array of 5 likely interview questions), ' +
        '"tips" (array of 3 concrete tips for tailoring the application). ' +
        'Base everything strictly on the job description. Do not invent facts.',
    },
    {
      role: 'user',
      content: `Company: ${company}\nRole: ${role}\n\nJob description:\n${clip(jobDescription)}`,
    },
  ];
}

const TONES = {
  professional: 'professional and polished',
  enthusiastic: 'warm and enthusiastic, while still professional',
  concise: 'concise and direct, under 180 words',
};

function coverLetterMessages({ applicant, company, role, jobDescription, notes, tone }) {
  return [
    {
      role: 'system',
      content:
        'You write tailored cover letters. Output only the letter text, no preamble, no placeholders in brackets. ' +
        `Tone: ${TONES[tone] || TONES.professional}. ` +
        'Keep it to 3 short paragraphs. Do not invent experience; if the applicant background is unknown, ' +
        'focus on motivation and relevant skills from the job description.',
    },
    {
      role: 'user',
      content:
        `Applicant name: ${applicant}\nCompany: ${company}\nRole: ${role}\n` +
        `${notes ? `Applicant notes: ${notes}\n` : ''}\nJob description:\n${clip(jobDescription)}`,
    },
  ];
}

module.exports = { analysisMessages, coverLetterMessages };
