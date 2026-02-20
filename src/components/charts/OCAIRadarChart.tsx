"use client";
/* ============================================================
 *  OCAI 방사형 차트 (Radar Chart)
 *  현재(As-Is) vs 목표(To-Be)를 4개 축으로 시각화합니다.
 *  축: 관계지향(Clan), 혁신지향(Adhocracy),
 *      시장지향(Market), 위계지향(Hierarchy)
 * ============================================================ */
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

/* 차트에 전달할 데이터 형식 */
interface OCAIDataPoint {
  dimension: string;   // 문화유형 이름 (한글)
  current: number;     // 현재(As-Is) 평균 점수
  preferred: number;   // 희망(To-Be) 평균 점수
}

interface OCAIRadarChartProps {
  data: OCAIDataPoint[];
}

export default function OCAIRadarChartComponent({ data }: OCAIRadarChartProps) {
  return (
    <div className="w-full h-[380px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="72%" data={data}>
          {/* 격자선 */}
          <PolarGrid stroke="#E8E0D6" strokeDasharray="3 3" />

          {/* 각도 축 (문화유형 이름 표시) */}
          <PolarAngleAxis
            dataKey="dimension"
            tick={{ fill: "#4A443F", fontSize: 13, fontWeight: 500 }}
          />

          {/* 반지름 축 (점수 범위) */}
          <PolarRadiusAxis
            angle={90}
            domain={[0, 50]}
            tick={{ fill: "#B5AEA6", fontSize: 11 }}
            tickCount={6}
          />

          {/* 현재(As-Is) 영역 - 산호색 */}
          <Radar
            name="현재 (As-Is)"
            dataKey="current"
            stroke="#F78166"
            fill="#F78166"
            fillOpacity={0.2}
            strokeWidth={2}
            dot={{ r: 4, fill: "#F78166" }}
          />

          {/* 희망(To-Be) 영역 - 파랑 */}
          <Radar
            name="희망 (To-Be)"
            dataKey="preferred"
            stroke="#6BA3CB"
            fill="#6BA3CB"
            fillOpacity={0.15}
            strokeWidth={2}
            strokeDasharray="6 3"
            dot={{ r: 4, fill: "#6BA3CB" }}
          />

          {/* 툴팁: 마우스 오버 시 수치 표시 */}
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E8E0D6",
              borderRadius: "12px",
              boxShadow: "0 4px 12px rgba(74,68,63,0.08)",
              padding: "8px 14px",
              fontSize: "13px",
              color: "#4A443F",
            }}
          />

          {/* 범례 */}
          <Legend
            wrapperStyle={{ fontSize: "13px", color: "#4A443F", paddingTop: "12px" }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
