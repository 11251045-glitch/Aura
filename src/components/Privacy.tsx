import PageLayout from './PageLayout';

export default function Privacy() {
  const sections = [
    {
      title: "1. Information We Collect",
      content: "We collect information you provide directly to us, such as when you create an account, build an application, or contact us for support. This includes your name, email address, and any code generated using our AI."
    },
    {
      title: "2. How We Use Your Information",
      content: "We use the information we collect to provide, maintain, and improve our services, including to personalize your experience and to develop new features."
    },
    {
      title: "3. Sharing of Information",
      content: "We do not share your personal information with third parties except as described in this Privacy Policy, such as with your consent or to comply with legal obligations."
    },
    {
      title: "4. Data Security",
      content: "We take reasonable measures to help protect information about you from loss, theft, misuse, and unauthorized access, disclosure, alteration, and destruction."
    },
    {
      title: "5. Your Choices",
      content: "You may update or correct information about you at any time by logging into your account or contacting us directly."
    },
    {
      title: "6. Changes to This Privacy Policy",
      content: "We may change this Privacy Policy from time to time. If we make changes, we will notify you by revising the date at the top of the policy."
    }
  ];

  return (
    <PageLayout 
      title="Privacy Policy" 
      subtitle="Last updated: March 24, 2026. Your privacy is important to us."
    >
      <div className="space-y-12">
        {sections.map((section, index) => (
          <div key={index} className="prose prose-invert max-w-none">
            <h2 className="text-2xl font-bold mb-4 text-white">{section.title}</h2>
            <p className="text-gray-400 leading-relaxed">
              {section.content}
            </p>
          </div>
        ))}
        
        <div className="pt-12 border-t border-white/5 text-center">
          <p className="text-sm text-gray-500">
            If you have any questions about this Privacy Policy, please contact us at <a href="mailto:privacy@aura.ai" className="text-indigo-400 hover:text-indigo-300">privacy@aura.ai</a>.
          </p>
        </div>
      </div>
    </PageLayout>
  );
}
