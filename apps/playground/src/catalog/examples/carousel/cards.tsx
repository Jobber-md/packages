'use client';

import { Card, CardDescription, CardHeader, CardTitle } from '@jobber-space/components/card';
import {
  Carousel,
  CarouselContent,
  CarouselIndicators,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  CarouselViewport,
} from '@jobber-space/components/carousel';

const courses = [
  { id: 'basics', title: 'Customer care basics', about: '12 questions · 20 minutes' },
  { id: 'returns', title: 'Returns and refunds', about: '8 steps · 35 minutes' },
  { id: 'telesales', title: 'Telesales: up-sell scripts', about: '5 steps · 25 minutes' },
  { id: 'retention', title: 'Retention calls', about: '6 steps · 30 minutes' },
  { id: 'escalation', title: 'When to escalate', about: '4 steps · 15 minutes' },
];

export default function Cards() {
  return (
    // One card to a view on a phone, two from `sm` up.
    <Carousel
      aria-label="Recommended courses"
      className="w-full max-w-xl [--carousel-per-view:1] sm:[--carousel-per-view:2]"
    >
      <CarouselViewport>
        <CarouselContent>
          {courses.map((course) => (
            <CarouselItem key={course.id}>
              <Card size="sm" className="h-full">
                <CardHeader>
                  <CardTitle>{course.title}</CardTitle>
                  <CardDescription>{course.about}</CardDescription>
                </CardHeader>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
      </CarouselViewport>
      <CarouselPrevious />
      <CarouselNext />
      <CarouselIndicators count={courses.length} />
    </Carousel>
  );
}
