import { PillToggleGroup } from '@/components/pill-toggle-group';
import { FlowType } from '@/constants/agent';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CompilationView } from './compilation-view';
import { PipelineView } from './pipeline-view';
import { WorkflowView } from './workflow-view';

export function Templates() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(FlowType.Compiler);

  const tabOptions = useMemo(
    () => [
      {
        value: FlowType.Compiler,
        label: t('flow.tabList.compilationOperator'),
      },
      { value: FlowType.Flow, label: t('flow.tabList.ingestionPipeline') },
      { value: FlowType.Agent, label: t('flow.tabList.workflow') },
    ],
    [t],
  );

  const handleTabChange = useCallback((value: string) => {
    setActiveTab(value as FlowType);
  }, []);

  return (
    <section
      className="border-t border-border-button pt-6"
      aria-labelledby="home-templates-title"
    >
      <h2
        id="home-templates-title"
        className="mb-4 text-lg font-semibold tracking-tight sm:text-xl"
      >
        {t('home.templates')}
      </h2>
      <PillToggleGroup
        options={tabOptions}
        value={activeTab}
        onChange={handleTabChange}
        className="mb-5 flex-wrap gap-2 [&_[data-state=on]]:border-brand-accent/40 [&_[data-state=on]]:bg-brand-accent/10 [&_[data-state=on]]:text-brand-accent"
      />
      {activeTab === FlowType.Compiler && <CompilationView />}
      {activeTab === FlowType.Agent && <WorkflowView />}
      {activeTab === FlowType.Flow && <PipelineView />}
    </section>
  );
}
