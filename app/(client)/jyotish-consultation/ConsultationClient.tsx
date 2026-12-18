"use client";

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
  const topics = initialTopics;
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
