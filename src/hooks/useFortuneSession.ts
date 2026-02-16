"use client";

import { useState, useCallback } from "react";
import { UserInfo, Phase, FortuneSession } from "@/lib/types";

const INFO_TAG_REGEX = /<!--INFO:([\s\S]*?)-->/;

const EMPTY_USER_INFO: UserInfo = {
  name: null,
  gender: null,
  birthDate: null,
  birthTime: null,
};

export function useFortuneSession() {
  const [session, setSession] = useState<FortuneSession>({
    phase: "GATHERING",
    userInfo: { ...EMPTY_USER_INFO },
  });

  const parseInfoFromMessage = useCallback(
    (content: string): { cleanContent: string; updatedInfo: UserInfo | null } => {
      const match = content.match(INFO_TAG_REGEX);
      if (!match) {
        return { cleanContent: content, updatedInfo: null };
      }

      const cleanContent = content.replace(INFO_TAG_REGEX, "").trim();

      try {
        const parsed = JSON.parse(match[1]);
        const updatedInfo: UserInfo = {
          name: parsed.name || session.userInfo.name,
          gender: parsed.gender || session.userInfo.gender,
          birthDate: parsed.birthDate || session.userInfo.birthDate,
          birthTime: parsed.birthTime || session.userInfo.birthTime,
        };
        return { cleanContent, updatedInfo };
      } catch {
        return { cleanContent, updatedInfo: null };
      }
    },
    [session.userInfo]
  );

  const updateSession = useCallback(
    (info: UserInfo) => {
      const allCollected =
        info.name && info.gender && info.birthDate && info.birthTime;

      setSession({
        phase: allCollected ? "FORTUNE" : "GATHERING",
        userInfo: info,
      });
    },
    []
  );

  const setPhase = useCallback((phase: Phase) => {
    setSession((prev) => ({ ...prev, phase }));
  }, []);

  return {
    session,
    parseInfoFromMessage,
    updateSession,
    setPhase,
  };
}
