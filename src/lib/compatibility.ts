export interface EquipmentSpecs {
  name: string;
  bladeSpeedClass?: string | null;
  bladeComposition?: string | null;
  playStyle?: string | null;
  rubberType?: string | null;
  spongeHardness?: string | null;
  speedRating?: number | null;
  spinRating?: number | null;
  controlRating?: number | null;
}

export interface CompatibilityAnalysis {
  status: "OPTIMAL" | "WARNING" | "IMBALANCED";
  overallStyle: string;
  speedScore: number;
  spinScore: number;
  controlScore: number;
  warnings: string[];
  recommendations: string[];
}

export function analyzeRacketCompatibility(
  blade: EquipmentSpecs | null,
  redRubber: EquipmentSpecs | null,
  blackRubber: EquipmentSpecs | null
): CompatibilityAnalysis {
  if (!blade || !redRubber || !blackRubber) {
    return {
      status: "WARNING",
      overallStyle: "Incomplete Setup",
      speedScore: blade?.speedRating ?? 0,
      spinScore: Math.round(((redRubber?.spinRating ?? 0) + (blackRubber?.spinRating ?? 0)) / 2),
      controlScore: blade?.controlRating ?? 0,
      warnings: ["กรุณาเลือกแผ่นไม้ ยางด้านแดง และยางด้านดำให้ครบทั้ง 3 ชิ้นเพื่อวิเคราะห์ความเข้ากันได้"],
      recommendations: [],
    };
  }

  const bSpeed = blade.speedRating ?? 75;
  const bControl = blade.controlRating ?? 75;
  const rSpeed = redRubber.speedRating ?? 75;
  const rSpin = redRubber.spinRating ?? 75;
  const rControl = redRubber.controlRating ?? 75;
  const bkSpeed = blackRubber.speedRating ?? 75;
  const bkSpin = blackRubber.spinRating ?? 75;
  const bkControl = blackRubber.controlRating ?? 75;

  const speedScore = Math.round(bSpeed * 0.45 + ((rSpeed + bkSpeed) / 2) * 0.55);
  const spinScore = Math.round((rSpin + bkSpin) / 2);
  const controlScore = Math.round(bControl * 0.5 + ((rControl + bkControl) / 2) * 0.5);

  const warnings: string[] = [];
  const recommendations: string[] = [];

  // Rule 1: Ultra-fast carbon/OFF+ blade paired with very hard fast rubbers -> low control warning
  const isFastBlade = blade.bladeSpeedClass === "OFF+" || bSpeed >= 92;
  const isHardFastRed = redRubber.spongeHardness === "Hard" || redRubber.spongeHardness === "Extra Hard" || rSpeed >= 92;
  const isHardFastBlack = blackRubber.spongeHardness === "Hard" || blackRubber.spongeHardness === "Extra Hard" || bkSpeed >= 92;

  if (isFastBlade && isHardFastRed && isHardFastBlack && controlScore < 72) {
    warnings.push(
      `ชุดไม้ ${blade.name} (${blade.bladeSpeedClass ?? "Fast"}) กับยางความเร็วสูงทั้งสองด้านมีค่า Control เฉลี่ย ${controlScore}/100 ซึ่งอาจควบคุมลูกยากสำหรับผู้เล่นระดับเริ่มต้นถึงกลาง`
    );
    recommendations.push("แนะนำสำหรับผู้เล่นระดับแข่งขันที่มีวงสวิงสมบูรณ์ หรือพิจารณายางฟองน้ำ Medium เพื่อเพิ่มการควบคุม");
  }

  // Rule 2: Defensive blade paired with aggressive OFF+ rubbers
  const isDefBlade = blade.bladeSpeedClass === "ALL-" || blade.bladeSpeedClass === "ALL" || bSpeed <= 68;
  const hasUltraFastRubber = rSpeed >= 93 || bkSpeed >= 93;
  if (isDefBlade && hasUltraFastRubber) {
    warnings.push(
      `แผ่นไม้สายควบคุม (${blade.bladeSpeedClass ?? "ALL"}) ถูกจับคู่กับยางความเร็วสูง (${Math.max(rSpeed, bkSpeed)}/100) อาจทำให้ฟีลลิ่งการตีไม่สมดุล`
    );
  }

  // Rule 3: Long pips / Anti-spin on both sides
  const redSpecial = redRubber.rubberType === "Long Pips" || redRubber.rubberType === "Anti";
  const blackSpecial = blackRubber.rubberType === "Long Pips" || blackRubber.rubberType === "Anti";
  if (redSpecial && blackSpecial) {
    warnings.push(
      `เลือกใช้ยาง ${redRubber.rubberType} และ ${blackRubber.rubberType} ทั้งสองด้าน ทำให้ไม่สามารถสร้างสปินบุกได้ตามปกติ`
    );
    recommendations.push("โดยทั่วไปนิยมใช้ยางเรียบ (Inverted) ด้านหนึ่งสำหรับบุก และยางเม็ดยาว/แอนตี้ (Long Pips/Anti) อีกด้านสำหรับตัดหรือบล็อก");
  }

  // Rule 4: Carbon / ZLC blade + Soft sponge synergy
  if ((blade.bladeComposition === "Carbon" || blade.bladeComposition === "ALC" || blade.bladeComposition === "ZLC") &&
      (redRubber.spongeHardness === "Soft" || blackRubber.spongeHardness === "Soft")) {
    recommendations.push(
      `โครงสร้างไม้ ${blade.bladeComposition} จับคู่กับยางฟองน้ำนุ่มช่วยให้ลูกเกาะหน้ายางดีขึ้นและลดแรงสะท้าน เหมาะกับการท็อปสปินใกล้-กลางโต๊ะ`
    );
  }

  // Determine overall style from ratings
  let overallStyle = "Allround Balanced";
  if (speedScore >= 88 && spinScore >= 85) {
    overallStyle = "Power Offensive / Loop Drive";
  } else if (speedScore >= 82) {
    overallStyle = "Offensive Attack";
  } else if (redSpecial || blackSpecial || controlScore >= 88) {
    overallStyle = "Control / Modern Defensive";
  } else if (spinScore >= 85) {
    overallStyle = "Spin-Oriented Allround+";
  }

  if (warnings.length === 0) {
    recommendations.push(
      `ชุดอุปกรณ์มีความสมดุลดี (Speed ${speedScore} / Spin ${spinScore} / Control ${controlScore}) เหมาะกับสไตล์ ${overallStyle}`
    );
  }

  const status: CompatibilityAnalysis["status"] =
    warnings.length >= 2 || (isDefBlade && hasUltraFastRubber) || (redSpecial && blackSpecial)
      ? "IMBALANCED"
      : warnings.length === 1
      ? "WARNING"
      : "OPTIMAL";

  return {
    status,
    overallStyle,
    speedScore,
    spinScore,
    controlScore,
    warnings,
    recommendations,
  };
}
