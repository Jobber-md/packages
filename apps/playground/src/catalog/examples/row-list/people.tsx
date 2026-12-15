'use client';

import { XIcon } from 'lucide-react';
import { useState } from 'react';

import { Avatar, AvatarFallback } from '@jobber-space/components/avatar';
import { Button } from '@jobber-space/components/button';
import { Card } from '@jobber-space/components/card';
import {
  Row,
  RowBody,
  RowEnd,
  RowList,
  RowMedia,
  RowMeta,
  RowTitle,
} from '@jobber-space/components/row-list';

// Invented people with access to a shared project.
const everyone = [
  { initials: 'AP', name: 'Ana Popescu', role: 'Owner' },
  { initials: 'IC', name: 'Ion Ceban', role: 'Editor' },
  { initials: 'MR', name: 'Maria Rusu', role: 'Viewer' },
];

export default function People() {
  const [people, setPeople] = useState(everyone);

  return (
    // A flush card, so the rules between the rows reach its edges.
    <Card size="flush" className="w-full max-w-md">
      <RowList variant="divided">
        {people.map((person) => (
          <Row key={person.name}>
            <RowMedia>
              <Avatar size="sm">
                <AvatarFallback>{person.initials}</AvatarFallback>
              </Avatar>
            </RowMedia>
            <RowBody>
              <RowTitle>{person.name}</RowTitle>
              <RowMeta>{person.role}</RowMeta>
            </RowBody>
            {person.role === 'Owner' ? null : (
              <RowEnd>
                <Button
                  variant="ghost"
                  tone="neutral"
                  size="sm"
                  aria-label={`Remove ${person.name}`}
                  onClick={() =>
                    setPeople((current) => current.filter((other) => other.name !== person.name))
                  }
                >
                  <XIcon aria-hidden />
                </Button>
              </RowEnd>
            )}
          </Row>
        ))}
      </RowList>
    </Card>
  );
}
