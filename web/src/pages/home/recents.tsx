import { CardContainer } from '@/components/card-container';
import { HomeCard } from '@/components/home-card';
import { AgentCategory } from '@/constants/agent';
import { useNavigatePage } from '@/hooks/logic-hooks/navigate-hooks';
import { ChevronRight } from 'lucide-react';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

enum RecentType {
  Chat = 'chat',
  Search = 'search',
  Workflow = 'workflow',
  Pipeline = 'pipeline',
}

interface RecentRecord {
  id: string;
  name: string;
  description: string;
  update_time: string;
  type: RecentType;
}

const InitialRecents: RecentRecord[] = [
  {
    id: 'recent-chat-1',
    name: 'Chat',
    description: 'Recent chat conversation',
    update_time: '2026-12-01T09:30:00Z',
    type: RecentType.Chat,
  },
  {
    id: 'recent-search-1',
    name: 'Search',
    description: 'Recent search activity',
    update_time: '2026-11-30T16:45:00Z',
    type: RecentType.Search,
  },
  {
    id: 'recent-workflow-1',
    name: 'Workflow',
    description: 'Recent agent workflow',
    update_time: '2026-11-29T11:15:00Z',
    type: RecentType.Workflow,
  },
  {
    id: 'recent-pipeline-1',
    name: 'Pipeline',
    description: 'Recent data pipeline',
    update_time: '2026-11-28T08:00:00Z',
    type: RecentType.Pipeline,
  },
];

interface RecentCardProps {
  recent: RecentRecord;
  onOpen: (id: string) => void;
}

function RecentCard({ recent, onOpen }: RecentCardProps) {
  const handleOpen = useCallback(() => {
    onOpen(recent.id);
  }, [onOpen, recent.id]);

  return (
    <HomeCard
      testId={`recent-card-${recent.id}`}
      data={recent}
      onClick={handleOpen}
      moreDropdown={
        <ChevronRight
          aria-hidden="true"
          className="size-4 text-text-secondary rtl:rotate-180"
        />
      }
      className="min-h-24 gap-3.5 rounded-xl border border-border-button bg-bg-base px-4 py-4 shadow-none transition-colors hover:border-brand-accent/45 hover:shadow-none"
      contentClassName="w-full text-text-secondary"
      descriptionClassName="text-sm"
    />
  );
}

export function Recents() {
  const { t } = useTranslation();
  const { navigateToAgent, navigateToChat, navigateToSearch } =
    useNavigatePage();
  const recents = InitialRecents;

  const handleOpen = useCallback(
    (id: string) => {
      const recent = recents.find((item) => item.id === id);
      if (!recent) {
        return;
      }

      switch (recent.type) {
        case RecentType.Chat:
          navigateToChat(recent.id)();
          break;
        case RecentType.Search:
          navigateToSearch(recent.id)();
          break;
        case RecentType.Workflow:
          navigateToAgent(recent.id, AgentCategory.AgentCanvas)();
          break;
        case RecentType.Pipeline:
          navigateToAgent(recent.id, AgentCategory.DataflowCanvas)();
          break;
      }
    },
    [navigateToAgent, navigateToChat, navigateToSearch, recents],
  );

  return (
    <section aria-labelledby="home-recents-title">
      <header>
        <h2
          id="home-recents-title"
          className="mb-4 text-lg font-semibold tracking-tight sm:text-xl"
        >
          {t('home.recents')}
        </h2>
      </header>

      {recents.length > 0 ? (
        <CardContainer
          className="gap-3 2xl:grid-cols-4"
          showBottomSpacer={false}
        >
          {recents.map((recent) => (
            <RecentCard key={recent.id} recent={recent} onOpen={handleOpen} />
          ))}
        </CardContainer>
      ) : (
        <p className="text-sm text-text-secondary">{t('home.noRecents')}</p>
      )}
    </section>
  );
}
