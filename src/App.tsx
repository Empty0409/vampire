import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  HUNTERS,
  getHunterActiveSkill,
  getHunterUpgradeCost,
  type HunterId,
  type HunterRarity,
} from "./config/hunters";
import {
  STANDARD_WAVES,
  drawRoguelikeChoices,
  generateEndlessWave,
  getStandardWave,
  getWaveBaseBounty,
  isRoguelikeSelectionWave,
  type RoguelikeModifier,
  type RoguelikeId,
} from "./config/gameData";
import {
  createGameEngine,
  type GameEngine,
  type SkillStage,
} from "./engine/GameEngine";
import {
  createInitialGachaState,
  getOwnedHunterList,
  pullGacha,
  type GachaResult,
  type GachaState,
} from "./systems/gacha";
import "./styles.css";

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;
const RARITY_LABEL: Record<HunterRarity, string> = {
  R: "R",
  SR: "SR",
  SSR: "SSR",
};

function rarityClass(rarity: HunterRarity): string {
  return `rarity-${rarity.toLowerCase()}`;
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const spawnTimersRef = useRef<number[]>([]);
  const spawnedAllRef = useRef(false);
  const deployedRef = useRef<Partial<Record<HunterId, string>>>({});
  const [gacha, setGacha] = useState<GachaState>(() => {
    const initial = createInitialGachaState();
    ( ["frost_watchman", "thunder_brawler", "holy_exorcist"] as HunterId[] ).forEach((hunterId) => {
      initial.collection[hunterId] = { hunterId, stars: 1, cumulativeCost: 0, copies: 1 };
    });
    return initial;
  });
  const [hud, setHud] = useState({ defenseHp: 20, maxDefenseHp: 20, bounty: 350, wave: 1, enemies: 0, hunters: 0 });
  const [waveActive, setWaveActive] = useState(false);
  const [waveMessage, setWaveMessage] = useState("防線待命中");
  const [gameOver, setGameOver] = useState(false);
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [lastPull, setLastPull] = useState<GachaResult[]>([]);
  const [gachaError, setGachaError] = useState("");
  const [roguelikeChoices, setRoguelikeChoices] = useState<RoguelikeModifier[]>([]);
  const [showRoguelike, setShowRoguelike] = useState(false);
  const [selectedTab, setSelectedTab] = useState<"recruit" | "roster">("recruit");
  const [selectedHunter, setSelectedHunter] = useState<HunterId | null>(null);

  const syncHud = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setHud({
      defenseHp: engine.getDefenseHp(),
      maxDefenseHp: engine.state.maxDefenseHp,
      bounty: engine.getBounty(),
      wave: engine.getWave(),
      enemies: engine.getEnemies().filter((enemy) => enemy.alive).length,
      hunters: engine.getHunters().filter((hunter) => hunter.alive).length,
    });
    setGacha((current) => current.bounty === engine.getBounty()
      ? current
      : { ...current, bounty: engine.getBounty() });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = createGameEngine(canvas, {
      width: CANVAS_WIDTH,
      height: CANVAS_HEIGHT,
      pixelScale: 2,
      enableParticles: true,
      enableScreenShake: true,
      enableAudio: true,
    }, {
      onEnemyKilled: () => {
        syncHud();
      },
      onDefenseDamaged: () => {
        syncHud();
      },
      onGameOver: () => {
        setGameOver(true);
        setWaveMessage("防線失守");
      },
    });

    engineRef.current = engine;
    engine.setPath([
      { x: -12, y: 565 },
      { x: 280, y: 565 },
      { x: 570, y: 535 },
      { x: 870, y: 565 },
      { x: 1290, y: 565 },
    ]);

    // A small starting squad makes the first wave immediately playable.
    const starterIds: HunterId[] = ["frost_watchman", "thunder_brawler", "holy_exorcist"];
    starterIds.forEach((id, index) => {
      const hunter = engine.addHunter(id, 300 + index * 310, 430, 1);
      deployedRef.current[id] = hunter.id;
    });
    engine.start();
    syncHud();

    const hudTimer = window.setInterval(syncHud, 250);
    return () => {
      window.clearInterval(hudTimer);
      spawnTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      spawnTimersRef.current = [];
      engine.destroy();
      engineRef.current = null;
      deployedRef.current = {};
    };
  }, [syncHud]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const engine = engineRef.current;
      if (!engine || !waveActive || !spawnedAllRef.current || gameOver) return;
      const remaining = engine.getEnemies().some((enemy) => enemy.alive);
      if (!remaining) {
        spawnedAllRef.current = false;
        setWaveActive(false);
        const clearedWave = engine.getWave();
        const standard = getStandardWave(clearedWave);
        const bonus = standard?.clearBonus ?? Math.max(15, Math.floor(getWaveBaseBounty(clearedWave) * 0.25));
        engine.state.bounty += bonus;
        setGacha((current) => ({ ...current, bounty: engine.getBounty() }));
        setWaveMessage(`第 ${clearedWave} 波已清除 · +${bonus} 賞金`);
        if (isRoguelikeSelectionWave(clearedWave)) {
          setRoguelikeChoices(drawRoguelikeChoices(engine.state.ownedRoguelikes));
          setShowRoguelike(true);
        }
        engine.setWave(clearedWave + 1);
        syncHud();
      }
    }, 450);
    return () => window.clearInterval(timer);
  }, [waveActive, gameOver, syncHud]);

  const ownedHunters = useMemo(() => getOwnedHunterList(gacha.collection), [gacha.collection]);
  const selectedOwned = selectedHunter ? gacha.collection[selectedHunter] : undefined;

  const performPull = (count: 1 | 10) => {
    const result = pullGacha(gacha, count);
    if (result.error) {
      setGachaError(result.error);
      setLastPull([]);
      return;
    }
    setGachaError("");
    setGacha(result.state);
    setLastPull(result.results);
    const engine = engineRef.current;
    if (engine) engine.state.bounty = result.state.bounty;

    // New recruits join the field automatically; duplicates strengthen a deployed copy.
    result.results.forEach((item) => {
      const currentEntityId = deployedRef.current[item.hunter.id];
      if (!currentEntityId && item.isNew && engine) {
        const index = engine.getHunters().length;
        const column = index % 4;
        const row = Math.floor(index / 4) % 2;
        const entity = engine.addHunter(
          item.hunter.id,
          230 + column * 275,
          390 + row * 125,
          1,
        );
        deployedRef.current[item.hunter.id] = entity.id;
      } else if (currentEntityId && item.starsAfter > item.starsBefore && engine) {
        const entity = engine.getHunter(currentEntityId);
        if (entity && item.starsAfter === entity.level + 1) {
          engine.upgradeHunter(entity.id, item.starsAfter as SkillStage);
        }
      }
    });
    syncHud();
  };

  const deployHunter = (id: HunterId) => {
    const engine = engineRef.current;
    const owned = gacha.collection[id];
    if (!engine || !owned || deployedRef.current[id]) return;
    const index = engine.getHunters().length;
    const column = index % 4;
    const row = Math.floor(index / 4) % 2;
    const entity = engine.addHunter(id, 230 + column * 275, 390 + row * 125, owned.stars as SkillStage);
    deployedRef.current[id] = entity.id;
    syncHud();
  };

  const upgradeHunter = (id: HunterId) => {
    const engine = engineRef.current;
    const entityId = deployedRef.current[id];
    const entity = entityId ? engine?.getHunter(entityId) : undefined;
    const owned = gacha.collection[id];
    if (!engine || !entity || !owned || entity.level >= 5) return;
    const cost = getHunterUpgradeCost(HUNTERS[id].rarity, (entity.level + 1) as 2 | 3 | 4 | 5);
    if (engine.state.bounty < cost) {
      setGachaError(`升級需要 ${cost} 賞金。`);
      return;
    }
    engine.state.bounty -= cost;
    const nextLevel = (entity.level + 1) as SkillStage;
    engine.upgradeHunter(entity.id, nextLevel);
    setGacha((current) => ({
      ...current,
      bounty: engine.getBounty(),
      collection: {
        ...current.collection,
        [id]: { ...owned, stars: nextLevel, cumulativeCost: owned.cumulativeCost + cost },
      },
    }));
    setGachaError("");
    syncHud();
  };

  const activateSkill = (id: HunterId) => {
    const engine = engineRef.current;
    const entityId = deployedRef.current[id];
    const entity = entityId ? engine?.getHunter(entityId) : undefined;
    if (!engine || !entity || entity.level !== 5) return;
    const skill = getHunterActiveSkill(HUNTERS[id]);
    engine.activateSaintMark(
      entity.id,
      skill.iconId,
      skill.duration,
      entity.attack * (skill.effects.damage?.multiplier ?? 0),
      skill.range.radius ?? Math.max(CANVAS_WIDTH, CANVAS_HEIGHT),
      skill.iconId,
    );
    syncHud();
  };

  const startWave = () => {
    const engine = engineRef.current;
    if (!engine || waveActive || gameOver || showRoguelike) return;
    const nextWave = engine.getWave();
    engine.setWave(nextWave);
    const standard = getStandardWave(nextWave);
    const groups = standard?.enemies ?? generateEndlessWave(nextWave).enemies;
    setWaveActive(true);
    setWaveMessage(`第 ${nextWave} 波進攻中`);
    spawnedAllRef.current = false;
    let delay = 0;
    for (const group of groups) {
      for (let i = 0; i < group.count; i += 1) {
        const timer = window.setTimeout(() => {
          if (!engineRef.current || engineRef.current.state.destroyed) return;
          engine.spawnEnemy(group.enemyId, 8, 565, nextWave);
          if (delay <= 700) syncHud();
        }, delay);
        spawnTimersRef.current.push(timer);
        delay += group.enemyId === "scarlet_prince" || group.enemyId === "first_ancestor" ? 1500 : 620;
      }
    }
    const completionTimer = window.setTimeout(() => {
      spawnedAllRef.current = true;
      syncHud();
    }, delay + 50);
    spawnTimersRef.current.push(completionTimer);
  };


  const togglePause = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (paused) engine.resume(); else engine.pause();
    setPaused(!paused);
  };

  const toggleMute = () => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.audio.setEnabled(muted);
    setMuted(!muted);
  };

  const chooseRoguelike = (id: RoguelikeId) => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.addRoguelike(id);
    setGacha((current) => ({ ...current, bounty: engine.getBounty() }));
    setShowRoguelike(false);
    setRoguelikeChoices([]);
    syncHud();
  };

  const restart = () => {
    window.location.reload();
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark">✦</div>
          <div>
            <p className="eyebrow">NIGHTFALL DEFENSE PROTOCOL</p>
            <h1>夜幕獵人 <span>／</span> 都市防線</h1>
          </div>
        </div>
        <div className="top-stats">
          <div className="stat-pill bounty"><span className="stat-icon">◈</span><span><small>賞金</small><strong>{hud.bounty.toLocaleString()}</strong></span></div>
          <div className="stat-pill defense"><span className="stat-icon">◇</span><span><small>防線</small><strong>{hud.defenseHp}<i> / {hud.maxDefenseHp}</i></strong></span></div>
          <div className="stat-pill wave"><span className="stat-icon">⌁</span><span><small>夜幕波次</small><strong>{hud.wave.toString().padStart(2, "0")}</strong></span></div>
        </div>
      </header>

      <section className="main-grid">
        <aside className="command-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">RECRUITMENT TERMINAL</p><h2>獵人招募</h2></div>
            <span className="online-dot">ONLINE</span>
          </div>
          <div className="tab-switcher">
            <button className={selectedTab === "recruit" ? "active" : ""} onClick={() => setSelectedTab("recruit")}>召集</button>
            <button className={selectedTab === "roster" ? "active" : ""} onClick={() => setSelectedTab("roster")}>編制 <b>{ownedHunters.length}/16</b></button>
          </div>

          {selectedTab === "recruit" ? (
            <div className="recruit-view">
              <div className="banner-art">
                <div className="banner-orbit orbit-one" /><div className="banner-orbit orbit-two" />
                <div className="banner-sigil">✧</div>
                <div className="banner-copy"><span>THE LAST WATCH</span><strong>召喚夜幕中的<br />最後防線</strong><small>R 60%　／　SR 30%　／　SSR 10%</small></div>
              </div>
              <div className="rate-row">
                <span className="rate-chip rarity-r">R <b>60%</b></span>
                <span className="rate-chip rarity-sr">SR <b>30%</b></span>
                <span className="rate-chip rarity-ssr">SSR <b>10%</b></span>
              </div>
              <div className="pull-actions">
                <button className="pull-button" onClick={() => performPull(1)}><span>單次召集</span><strong>◈ 120</strong></button>
                <button className="pull-button featured" onClick={() => performPull(10)}><span>十連召集</span><strong>◈ 1,080</strong><em>節省 120</em></button>
              </div>
              {gachaError && <p className="inline-error">{gachaError}</p>}
              {lastPull.length > 0 && (
                <div className="pull-results">
                  <div className="results-title"><span>召集結果</span><small>{lastPull.length} 位獵人</small></div>
                  <div className="result-grid">
                    {lastPull.map((result, index) => (
                      <button className={`result-card ${rarityClass(result.rarity)}`} key={`${result.hunter.id}-${index}`} onClick={() => { setSelectedHunter(result.hunter.id); setSelectedTab("roster"); }}>
                        <span className="result-rarity">{RARITY_LABEL[result.rarity]}</span>
                        <strong>{result.hunter.name}</strong>
                        <small>{result.isNew ? "NEW RECRUIT" : result.starsAfter > result.starsBefore ? `星級提升 ${result.starsBefore} → ${result.starsAfter}` : `重複獲得 +${result.convertedToBounty} 賞金`}</small>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <p className="panel-footnote">重複獲得將提升星級；滿星後轉換為部分賞金返還。</p>
            </div>
          ) : (
            <div className="roster-view">
              <div className="roster-summary"><strong>{ownedHunters.length} <small>/ 16</small></strong><span>已締結契約</span></div>
              {ownedHunters.length === 0 ? (
                <div className="empty-state"><span>⌘</span><strong>尚無獵人資料</strong><p>進行召集，建立你的第一支夜幕小隊。</p></div>
              ) : (
                <div className="roster-list">
                  {ownedHunters.map((owned) => {
                    const hunter = HUNTERS[owned.hunterId];
                    const deployed = Boolean(deployedRef.current[owned.hunterId]);
                    return (
                      <button className={`roster-item ${selectedHunter === owned.hunterId ? "selected" : ""}`} key={owned.hunterId} onClick={() => setSelectedHunter(owned.hunterId)}>
                        <span className={`roster-avatar ${rarityClass(hunter.rarity)}`} style={{ "--hunter-color": hunter.themeColor } as CSSProperties}>{hunter.name.slice(0, 1)}</span>
                        <span className="roster-info"><strong>{hunter.name}</strong><small>{hunter.rarity} · {hunter.growth.level1.weapon.name}</small></span>
                        <span className="star-count">{"★".repeat(owned.stars)}<i>{"☆".repeat(5 - owned.stars)}</i></span>
                        <span className={`deploy-state ${deployed ? "deployed" : "reserve"}`}>{deployed ? "出戰中" : "待命"}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              {selectedHunter && selectedOwned && (
                <div className="selected-hunter-card">
                  <div className="selected-hunter-head"><span>{HUNTERS[selectedHunter].rarity} CONTRACT</span><strong>{HUNTERS[selectedHunter].name}</strong></div>
                  <p>{HUNTERS[selectedHunter].growth.level1.description}</p>
                  <div className="selected-hunter-actions">
                    {!deployedRef.current[selectedHunter] ? <button onClick={() => deployHunter(selectedHunter)}>部署獵人</button> : <button onClick={() => upgradeHunter(selectedHunter)}>升級 <span>◈ {getHunterUpgradeCost(HUNTERS[selectedHunter].rarity, Math.min(5, selectedOwned.stars + 1) as 2 | 3 | 4 | 5)}</span></button>}
                    {deployedRef.current[selectedHunter] && selectedOwned.stars >= 5 && <button className="saint-button" onClick={() => activateSkill(selectedHunter)}>啟動聖痕</button>}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>

        <section className="battle-panel">
          <div className="battle-heading">
            <div><p className="eyebrow">LIVE TACTICAL FEED</p><h2>都市防線監控</h2></div>
            <div className="battle-status"><span className={waveActive ? "pulse-dot danger" : "pulse-dot"} />{waveActive ? "接敵中" : "監控中"}</div>
          </div>
          <div className="canvas-frame">
            <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} aria-label="夜幕獵人都市防線戰場" />
            <div className="canvas-overlay top-left"><span>SECTOR 07</span><b>NEON DISTRICT</b></div>
            <div className="canvas-overlay top-right"><span>HOSTILES</span><b>{hud.enemies.toString().padStart(2, "0")}</b></div>
            <div className="canvas-overlay bottom-left"><span>DEFENSE LINE</span><b>{hud.hunters} HUNTERS DEPLOYED</b></div>
          </div>
          <div className="battle-footer">
            <div className="wave-caption"><span className="wave-indicator">{waveActive ? "●" : "◌"}</span><span>{waveMessage}</span></div>
            <div className="battle-actions">
              <button className="secondary-button" onClick={togglePause}>{paused ? "繼續" : "暫停"}</button>
              <button className="secondary-button" onClick={toggleMute}>{muted ? "開啟音效" : "靜音"}</button>
              <button className="primary-button" onClick={startWave} disabled={waveActive || gameOver || showRoguelike}>開始第 {hud.wave} 波 <span>→</span></button>
            </div>
          </div>
          <div className="battle-legend"><span><i className="legend-hunter" />獵人單位</span><span><i className="legend-enemy" />吸血鬼</span><span><i className="legend-ritual" />儀式法陣</span><span><i className="legend-saint" />聖痕覺醒</span></div>
        </section>
      </section>

      <section className="bottom-grid">
        <div className="lower-panel skill-panel">
          <div className="lower-heading"><div><p className="eyebrow">SAINT MARK SHORTCUTS</p><h3>聖痕快捷欄</h3></div><span>LV.5 ONLY</span></div>
          <div className="skill-shortcuts">
            {ownedHunters.filter((owned) => owned.stars >= 5).map((owned) => {
              const hunter = HUNTERS[owned.hunterId];
              const entityId = deployedRef.current[owned.hunterId];
              const entity = entityId ? engineRef.current?.getHunter(entityId) : undefined;
              const skill = getHunterActiveSkill(hunter);
              return <button key={owned.hunterId} className="skill-shortcut" style={{ "--hunter-color": hunter.themeColor } as CSSProperties} disabled={!entity || !entity.activeSkillReady} onClick={() => activateSkill(owned.hunterId)}><span className="skill-glyph">✧</span><span><strong>{skill.buttonName}</strong><small>{entity?.activeSkillReady ? "READY" : "COOLDOWN"}</small></span></button>;
            })}
            {ownedHunters.every((owned) => owned.stars < 5) && <p className="muted-empty">獵人達到 Lv.5 後，主動聖痕技能將顯示於此。</p>}
          </div>
        </div>
        <div className="lower-panel field-panel">
          <div className="lower-heading"><div><p className="eyebrow">FIELD INTELLIGENCE</p><h3>戰場情報</h3></div><span>REALTIME</span></div>
          <div className="field-stats"><div><small>部署獵人</small><strong>{hud.hunters}<i> 位</i></strong></div><div><small>存活敵人</small><strong>{hud.enemies}<i> 隻</i></strong></div><div><small>防線完整度</small><strong>{Math.max(0, Math.round((hud.defenseHp / Math.max(1, hud.maxDefenseHp)) * 100))}<i>%</i></strong></div></div>
        </div>
      </section>

      {showRoguelike && (
        <div className="modal-backdrop">
          <section className="choice-modal">
            <p className="eyebrow">ROGUELIKE RELIC ACQUIRED</p>
            <h2>選擇一項夜幕契約</h2>
            <p className="modal-intro">戰場暫時穩定。選擇一項永久生效的全局增益。</p>
            <div className="relic-options">
              {roguelikeChoices.map((choice) => (
                <button key={choice.id} className="relic-card" style={{ "--relic-color": choice.themeColor } as CSSProperties} onClick={() => chooseRoguelike(choice.id)}>
                  <span className="relic-icon">✧</span><strong>{choice.name}</strong><p>{choice.description}</p><small>ACCEPT CONTRACT →</small>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {gameOver && (
        <div className="modal-backdrop">
          <section className="gameover-modal">
            <p className="eyebrow">DEFENSE PROTOCOL FAILED</p>
            <h2>都市防線失守</h2>
            <p>夜幕吞噬了第 {hud.wave} 波防線。重新整備，再次迎戰。</p>
            <button className="primary-button" onClick={restart}>重新開始 <span>↻</span></button>
          </section>
        </div>
      )}
      <footer className="site-footer"><span>協約都市防衛局 · 特別行動處</span><span>FIELD BUILD 0.4.0 <i>／</i> NIGHT WATCH ACTIVE</span></footer>
    </main>
  );
}

export default App;
