"use client";

import { useState, useEffect } from "react";
import {
  ChartNoAxesCombined,
  CircleSlash2,
  Clock3,
  Flame,
  Heart,
  House,
  Plane,
  Scale,
} from "lucide-react";
import { useContentSync } from "@/lib/client/use-content-sync";
import styles from "./jyotish-consultation.module.css";

type ConsultationTopic = {
  id: string;
  title: string;
  description: string;
  Icon: typeof Heart;
};

export default function ConsultationClient({
  initialTopics,
}: {
  initialTopics: ConsultationTopic[];
}) {
  const [topics, setTopics] = useState<ConsultationTopic[]>(initialTopics);

  // Sync with server when initialTopics updates after router.refresh()
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTopics(initialTopics);
  }, [initialTopics]);

  // Setup automatic content synchronization
  useContentSync({
    section: "jyotish-consultation",
    pollingInterval: 45000, // 45 seconds
  });

  return (
    <ul className={styles.topicGrid}>
      {topics.map(({ title, description, Icon, id }) => (
        <li className={styles.topicCard} key={id}>
          <span className={styles.topicIcon}>
            <Icon aria-hidden="true" size={18} strokeWidth={1.8} />
          </span>
          <h3>{title}</h3>
          <p>{description}</p>
        </li>
      ))}
    </ul>
  );
}

export { Heart, Clock3, Plane, House, ChartNoAxesCombined, Scale, Flame, CircleSlash2 };
