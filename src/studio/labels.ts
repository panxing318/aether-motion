import { useI18n } from '../i18n';

export function useLabels() {
  const { language } = useI18n();
  return (en: string, zh: string, ja: string, es: string) => ({ en, zh, ja, es })[language];
}

export function useCategories() {
  const l = useLabels();
  return [
    { name: l('Sculpture', '三维雕塑', '立体', 'Escultura'), kinds: ['Sculpture'] },
    { name: l('Light', '光影', '光', 'Luz'), kinds: ['Light', 'Landscape'] },
    { name: l('Particles', '粒子', '粒子', 'Partículas'), kinds: ['Particles'] },
    { name: l('Type', '动态排版', '文字', 'Tipografía'), kinds: ['Typography'] },
    { name: l('Mechanics', '几何与物理', '物理', 'Mecánica'), kinds: ['Mechanics', 'Geometry', 'Signal'] },
    { name: l('Models', '数据模型', 'モデル', 'Modelos'), kinds: ['Models', 'Data'] },
    { name: l('Agent UI', '智能体', 'エージェント', 'Agentes'), kinds: ['Agent UI'] },
  ];
}
