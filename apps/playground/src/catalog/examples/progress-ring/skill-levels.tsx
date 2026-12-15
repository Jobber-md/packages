'use client';

import { HeadsetIcon, MessageSquareIcon, ShoppingCartIcon } from 'lucide-react';

import { IconTile } from '@jobber-space/components/icon-tile';
import { ProgressRing } from '@jobber-space/components/progress-ring';

const levels = 4;

const skills = [
  { id: 'calls', name: 'Calls', icon: HeadsetIcon, level: 3 },
  { id: 'chat', name: 'Chat', icon: MessageSquareIcon, level: 1 },
  { id: 'sales', name: 'Sales', icon: ShoppingCartIcon, level: 4 },
];

export default function SkillLevels() {
  return (
    <ul className="flex gap-6">
      {skills.map((skill) => (
        // `group/ring` shows the next level while the pointer is over the skill.
        <li key={skill.id} className="group/ring flex flex-col items-center gap-2">
          <ProgressRing
            value={skill.level}
            max={levels}
            segments={levels}
            {...(skill.level < levels && { preview: skill.level + 1 })}
            aria-label={`${skill.name}, level ${skill.level} of ${levels}`}
          >
            <IconTile tone="primary">
              <skill.icon aria-hidden />
            </IconTile>
          </ProgressRing>
          <span className="text-sm text-neutral">{skill.name}</span>
        </li>
      ))}
    </ul>
  );
}
