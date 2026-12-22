import type { SpecialPageId } from '../../../captive/types';
import { CampaignBody, CampaignFullscreen, CampaignPopup } from './CampaignViews';
import { CompleteScreen, EntryScreen, ForgotScreen, RegisterScreen, ResetScreen } from './FormScreens';
import { SocialAccountScreen, SocialExpiredScreen, SocialOpenScreen } from './SocialScreens';
import { ApprovalScreen, ConnectingScreen, SpecialPage, VerifyScreen, WelcomeBackScreen } from './StatusScreens';
import { SuccessScreen } from './SuccessScreen';
import { SurveyForm } from './SurveyForm';
import type { GuestFlow } from './useGuestFlow';

function Survey({ flow, at }: { flow: GuestFlow; at: 'entry' | 'connect' }) {
  const survey = flow.survey(at);
  return survey ? <SurveyForm key={survey.id} flow={flow} survey={survey} onDone={flow.advance} /> : null;
}

/** Akış ekranı → bileşen. Yeni bir ekran buraya ve captive/flow.ts'ye eklenir. */
export function GuestScreens({ flow }: { flow: GuestFlow }) {
  const { screen } = flow;
  switch (screen) {
    case 'survey-entry': return <Survey flow={flow} at="entry" />;
    case 'welcome-back': return <WelcomeBackScreen flow={flow} />;
    case 'entry': return (
      <>
        <EntryScreen flow={flow} />
        {flow.campaigns('banner').map((campaign) => <div key={campaign.id} className="mc-banner"><CampaignBody flow={flow} campaign={campaign} /></div>)}
        <CampaignPopup flow={flow} />
      </>
    );
    case 'register': return <RegisterScreen flow={flow} />;
    case 'forgot': return <ForgotScreen flow={flow} />;
    case 'reset': return <ResetScreen flow={flow} />;
    case 'verify': return <VerifyScreen flow={flow} />;
    case 'approval': return <ApprovalScreen flow={flow} />;
    case 'social-open': return <SocialOpenScreen flow={flow} />;
    case 'social-account': return <SocialAccountScreen flow={flow} />;
    case 'social-expired': return <SocialExpiredScreen flow={flow} />;
    case 'complete': return <CompleteScreen flow={flow} />;
    case 'survey-connect': return <Survey flow={flow} at="connect" />;
    case 'ad': return <CampaignFullscreen flow={flow} />;
    case 'connecting': return <ConnectingScreen flow={flow} />;
    case 'success': return <SuccessScreen flow={flow} />;
    default: return <SpecialPage flow={flow} page={screen.replace('page-', '') as SpecialPageId} />;
  }
}
