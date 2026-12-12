/**
 * @changes 2026 KOCMOHABT (https://github.com/CeladonSS13/Shiptest/pull/2647)
 * @TDLR From anything changes, see History in GIT and PR.
 */
import { Component } from 'inferno'; // [/CELADON-ADD] - импорт для работы
import { storage } from 'common/storage';// [/CELADON-ADD] - импорт для работы
import { useBackend, useLocalState } from '../backend';// [/CELADON-EDIT] - иначе увы. Добавил ", useLocalState"
import {
  Button,
  ByondUi,
  LabeledList,
  Section,
  ProgressBar,
  AnimatedNumber,
  Knob,
  LabeledControls,
  NumberInput,
  Divider,
  Stack,
  NoticeBox,
} from '../components';
import { Window } from '../layouts';
import { Table } from '../components/Table';
import { decodeHtmlEntities } from 'common/string';
// [/CELADON-EDIT] - для работы рефрешера
// [/CELADON-ADD]
class MapMountNotifier extends Component {
  componentDidMount() {
    this.props.onMount?.();
  }
  render() {
    return null;
  }
}
// [/CELADON-EDIT]

export const HelmConsole = (_props, context) => {
  const { act, data } = useBackend(context);
  const { mapRef, isViewer } = data;
  return (
    <Window width={1130} height={700}>
      <Window.Content>
        <Stack fill>
          <Stack.Item width="230px" overflowX="auto">
            {!!data.docked && (
              <NoticeBox>Ship docked to: {data.docked}</NoticeBox>
            )}
            {!isViewer && <ShipControlContent />}
            <ShipContent />
          </Stack.Item>
          <Stack.Item grow>
            <ByondUi
              height="100%"
              width="100%"
              params={{
                id: mapRef,
                type: 'map',
              }}
            />
            <MapMountNotifier onMount={() => act('map_mounted')} />
          </Stack.Item>
          <Stack.Item width="230px" overflowX="auto">
            {!!data.docked && (
              <NoticeBox>Ship docked to: {data.docked}</NoticeBox>
            )}
            <SharedContent />
          </Stack.Item>
        </Stack>
      </Window.Content>
    </Window>
  );
};

const SharedContent = (_props, context) => {
  const { act, data } = useBackend(context);
  const { isViewer, canRename, shipInfo = [], otherInfo = [], arpa_ships = [], calibrating } = data;
  let flyable = !data.docking && !data.docked;
  return (
    <>
      <Section
        title={
          <Button.Input
            content={decodeHtmlEntities(shipInfo.prefixed)}
            currentValue={shipInfo.name}
            disabled={isViewer || !canRename}
            onCommit={(_e, value) =>
              act('rename_ship', {
                newName: value,
              })
            }
          />
        }
        buttons={
          <Button
              tooltip="Refresh Ship Stats"
              tooltipPosition="left"
              icon="sync"
              disabled={isViewer}
              onClick={() => act('reload_ship')}
            />
        }
      >
        <LabeledList>
          <LabeledList.Item label="Class">{shipInfo.class}</LabeledList.Item>
          <LabeledList.Item label="Sensor Range">
            <ProgressBar
              value={shipInfo.sensor_range}
              minValue={1}
              maxValue={8}
            >
              <AnimatedNumber value={shipInfo.sensor_range} />
            </ProgressBar>
            <Table.Cell>
              <Button
                tooltip="Decrease Signal Length"
                tooltipPosition="right"
                icon="arrow-left"
                // [CELADON-ADD] - subshuttle fix
                disabled={data.issubshuttle != null}
                // [/CELADON-ADD] - subshuttle fix
                onClick={() => act('sensor_decrease')}
              />
              <Button
                tooltip="Increase Signal Length"
                tooltipPosition="right"
                icon="arrow-right"
                // [CELADON-ADD] - subshuttle fix
                disabled={data.issubshuttle != null}
                // [/CELADON-ADD] - subshuttle fix
                onClick={() => act('sensor_increase')}
              />
            </Table.Cell>
          </LabeledList.Item>
          {shipInfo.mass && (
            <LabeledList.Item label="Mass">
              {shipInfo.mass + 'tonnes'}
            </LabeledList.Item>
          )}
        </LabeledList>
      </Section>
      <Section title="Radar"
        buttons={
          <>
            <Button // [CELADON-ADD] - Signal S.O.S - mod_celadon\wideband\code\signal.dm
              tooltip="Send S.O.S."
              tooltipPosition="left"
              icon="globe"
              disabled={isViewer}
              onClick={() => act('send_sos')}
            />
            <Button
              tooltip={calibrating ? 'Cancel Jump' : 'Bluespace Jump'}
              tooltipPosition="left"
              icon={calibrating ? 'times' : 'angle-double-right'}
              color={calibrating ? 'bad' : 'average'}
              disabled={!flyable}
              onClick={() => act('bluespace_jump')}
            />
          </>
        }
		>
        <Table>
          <Table.Row bold>
            <Table.Cell>Name</Table.Cell>
            {!isViewer && <Table.Cell>Hail</Table.Cell>}
            {!isViewer && <Table.Cell>Act</Table.Cell>}
            {!isViewer && <Table.Cell>Dock</Table.Cell>}
          </Table.Row>
          {otherInfo.map((ship) => (
            <Table.Row key={ship.name}>
              <Table.Cell>{ship.name}</Table.Cell>
              {!isViewer && (
                <Table.Cell>
                  <Button
                    tooltip="Hail"
                    tooltipPosition="left"
                    icon="circle"
                    disabled={isViewer}
                    onClick={() =>
                      act('hail', {
                        ship_to_act: ship.ref,
                      })
                    }
                  />
                </Table.Cell>
              )}
              {!isViewer && (
                <Table.Cell>
                  <Button
                    tooltip="Interact Dock"
                    tooltipPosition="left"
                    icon="anchor"
                    disabled={
                      isViewer ||
                      data.speed > 0 ||
                      data.docked ||
                      data.docking ||
                      !ship.candock
                    }
                    onClick={() =>
                      act('act_overmap', {
                        ship_to_act: ship.ref,
                      })
                    }
                  />
                </Table.Cell>
              )}
              {!isViewer && (
                <Table.Cell>
                  <Button
                    tooltip="Quick Dock"
                    tooltipPosition="left"
                    icon="anchor"
                    color={'red'}
                    disabled={
                      // I hate this so much
                      isViewer ||
                      data.speed > 0 ||
                      data.docked ||
                      data.docking ||
                      !ship.candock
                    }
                    onClick={() =>
                      act('quick_dock', {
                        ship_to_act: ship.ref,
                      })
                    }
                  />
                </Table.Cell>
              )}
            </Table.Row>
          ))}
        </Table>
      </Section>
      <Section title="ARPA">
        {arpa_ships.map((ship) => (
          <Table.Row key={ship.name}>
            <Table.Cell>{ship.name}</Table.Cell>
            <Divider vertical hidden />
            <Table.Cell>BRG:{ship.brg}°</Table.Cell>
            <Table.Cell>
              T/CPA:{ship.cpa}m {ship.tcpa}s
            </Table.Cell>
          </Table.Row>
        ))}
      </Section>
    </>
  );
};

// Content included on helms when they're controlling ships
const ShipContent = (_props, context) => {
  const { act, data } = useBackend(context);
  const {
    isViewer,
    engineInfo,
    estThrust,
    burnPercentage,
    speed,
    course,
    heading,
    sector,
    eta,
    x,
    y,
  } = data;
  return (
    <>
      <Section title="Velocity">
        <LabeledList>
          <LabeledList.Item label="Speed">
            <ProgressBar
              ranges={{
                good: [0, 4],
                average: [4, 7],
                bad: [7, Infinity],
              }}
              maxValue={10}
              value={speed}
            >
              <AnimatedNumber
                value={speed}
                // [CELADON-EDIT] - CELADON FIXES
                // format={(value) => value.toFixed(1)} // CELADON-EDIT - ORIGINAL
                format={(value) => value.toFixed(2)}
                // [/CELADON-EDIT]
              />
              Gm/s
            </ProgressBar>
          </LabeledList.Item>
          <LabeledList.Item label="Heading">
            <AnimatedNumber value={heading} />
          </LabeledList.Item>
          <LabeledList.Item label="Course">
            <AnimatedNumber value={course} />
          </LabeledList.Item>
          <LabeledList.Item label="Position">
            X
            <AnimatedNumber value={x} />
            /Y
            <AnimatedNumber value={y} />
          </LabeledList.Item>
          <LabeledList.Item label="Sector">
            <AnimatedNumber value={sector} />
          </LabeledList.Item>
          <LabeledList.Item label="ETA">
            <AnimatedNumber value={eta} />
          </LabeledList.Item>
        </LabeledList>
      </Section>
      <Section
        title="Engines"
        buttons={
          <Button
            tooltip="Refresh Engine"
            tooltipPosition="left"
            icon="sync"
            disabled={isViewer}
            onClick={() => act('reload_engines')}
          />
        }
      >
        <Table>
          <Table.Row bold>
            <Table.Cell collapsing>Name</Table.Cell>
            <Table.Cell fluid>Fuel</Table.Cell>
          </Table.Row>
          {engineInfo &&
            engineInfo.map((engine) => (
              <Table.Row key={engine.name} className="candystripe">
                <Table.Cell collapsing>
                  <Button
                    content={
                      engine.name.length < 14// [/CELADON-EDIT] это чё за пакемон был. len нету
                        ? engine.name
                        : engine.name.slice(0, 10) + '...'
                    }
                    color={engine.enabled && 'good'}
                    icon={engine.enabled ? 'toggle-on' : 'toggle-off'}
                    disabled={isViewer}
                    tooltip="Toggle Engine"
                    tooltipPosition="right"
                    onClick={() =>
                      act('toggle_engine', {
                        engine: engine.ref,
                      })
                    }
                  />
                </Table.Cell>
                <Table.Cell fluid>
                  {!!engine.maxFuel && (
                    <ProgressBar
                      fluid
                      ranges={{
                        good: [50, Infinity],
                        average: [25, 50],
                        bad: [-Infinity, 25],
                      }}
                      maxValue={engine.maxFuel}
                      minValue={0}
                      value={engine.fuel}
                    >
                      <AnimatedNumber
                        value={(engine.fuel / engine.maxFuel) * 100}
                        format={(value) => Math.round(value)}
                      />
                      %
                    </ProgressBar>
                  )}
                </Table.Cell>
              </Table.Row>
            ))}
          <Table.Row>
            <Table.Cell>Max thrust per second:</Table.Cell>
            <Table.Cell>
              <AnimatedNumber
                // [CELADON-EDIT] - CELADON FIXES
                // value={estThrust * 500} // CELADON-EDIT - ORIGINAL
                value={estThrust * 1600}
                // [/CELADON-EDIT]
                format={(value) => value.toFixed(2)}
              />
              Gm/s²
            </Table.Cell>
          </Table.Row>
        </Table>
      </Section>
    </>
  );
};

// Arrow directional controls
// [/CELADON-EDIT] Мега вставка, которая даёт возможность хукать кнопочки до взаимодествия их с миром
// [/CELADON-ADD]
const KEYBIND_STORAGE_KEY = 'helm-keybinds-v1';

const DEFAULT_KEYBINDS = {
  forward: 'KeyW',
  back: 'KeyS',
  rotate_left: 'KeyA',
  rotate_right: 'KeyD',
  stop: 'Space',
};

const ACTION_LABELS = {
  forward: 'Forward',
  back: 'Back',
  rotate_left: 'Rotate L',
  rotate_right: 'Rotate R',
  stop: 'Stop',
};

const keyLabel = (code) => {
  if (!code) return '-';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num ' + code.slice(6);
  const names = { ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right' };
  return names[code] || code;
};

const isTypingTarget = (target) =>
  !!target &&
  (target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.isContentEditable);

class HelmKeys extends Component {
  constructor(props) {
    super(props);
    this.handleKey = this.handleKey.bind(this);
  }

  componentDidMount() {
    window.addEventListener('keydown', this.handleKey, true);
    window.addEventListener('keyup', this.handleKey, true);
    storage
      .get(KEYBIND_STORAGE_KEY)
      .then((saved) => {
        if (saved && typeof saved === 'object' && saved.bindings) {
          this.props.onLoad(saved);
        }
      })
      .catch(() => {});
  }

  componentWillUnmount() {
    window.removeEventListener('keydown', this.handleKey, true);
    window.removeEventListener('keyup', this.handleKey, true);
  }

  handleKey(e) {
    const { enabled, bindings, listening } = this.props;
    if (e.isComposing || isTypingTarget(e.target)) {
      return;
    }
    const isDown = e.type === 'keydown';
    if (listening) {
      e.preventDefault();
      e.stopPropagation();
      if (!isDown || e.repeat) return;
      if (e.code === 'Escape') {
        this.props.onCancel();
      } else if (!/^(Shift|Control|Alt|Meta|Tab)/.test(e.code)) {
        this.props.onBind(listening, e.code);
      }
      return;
    }
    if (!enabled || e.ctrlKey || e.altKey || e.metaKey) {
      return;
    }
    const actionId = Object.keys(bindings).find((id) => bindings[id] === e.code);
    if (!actionId) {
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (isDown && !e.repeat) {
      this.props.onAction(actionId);
    }
  }

  render() {
    return null;
  }
}
// [/CELADON-EDIT]
const ShipControlContent = (_props, context) => {
  const { act, data } = useBackend(context);
  const {
    aiControls,
    aiUser,
    burnDirection,
    burnPercentage,
    speed,
    estThrust,
    rotating,
  } = data;
  let flyable = !data.docking && !data.docked;

  //  DIRECTIONS const idea from Lyra as part of their Haven-Urist project
  const DIRECTIONS = {
    north: 1,
    south: 2,
    east: 4,
    west: 8,
    northeast: 1 + 4,
    northwest: 1 + 8,
    southeast: 2 + 4,
    southwest: 2 + 8,
    stop: -1,
  };
  // [/CELADON-EDIT] тоже к теме управления клавой
  // [/CELADON-ADD]
  const [kbEnabled, setKbEnabled] = useLocalState(context, 'kbEnabled', false);
  const [kbBindings, setKbBindings] = useLocalState(context, 'kbBindings', DEFAULT_KEYBINDS);
  const [kbListening, setKbListening] = useLocalState(context, 'kbListening', null);
  const [kbDialog, setKbDialog] = useLocalState(context, 'kbDialog', false);

  const saveKeys = (enabled, bindings) => {
    storage.set(KEYBIND_STORAGE_KEY, { enabled, bindings }).catch(() => {});
  };
  const doAction = (id) => {
    if (!flyable) return;
    if (id === 'forward') act('change_heading', { dir: DIRECTIONS.north });
    if (id === 'back') act('change_heading', { dir: DIRECTIONS.south });
    if (id === 'rotate_left') act('rotate_left');
    if (id === 'rotate_right') act('rotate_right');
    if (id === 'stop' && !(burnDirection === 0 && !speed)) act('stop');
  };
  const bindKey = (id, code) => {
    const next = { ...kbBindings };
    for (const other of Object.keys(next)) {
      if (next[other] === code) next[other] = next[id]; // swap on conflict
    }
    next[id] = code;
    setKbBindings(next);
    setKbListening(null);
    saveKeys(kbEnabled, next);
  };
  // [/CELADON-EDIT] тоже к теме управления клавой
  return (
  // [/CELADON-EDIT] оборачиваем всё во фрагмент, так же для клавы
  // [/CELADON-ADD]
  <>
    <HelmKeys
      enabled={kbEnabled}
      bindings={kbBindings}
      listening={kbListening}
      onAction={doAction}
      onBind={bindKey}
      onCancel={() => setKbListening(null)}
      onLoad={(saved) => {
        setKbBindings({ ...DEFAULT_KEYBINDS, ...saved.bindings });
        setKbEnabled(!!saved.enabled);
      }}
    />
    <Section
      title="Navigation"
      buttons={
        <>
          <Button
            tooltip={kbEnabled ? 'Keyboard control: ON' : 'Keyboard control: OFF'}
            tooltipPosition="left"
            icon="keyboard"
            selected={kbEnabled}
            onClick={() => {
              setKbEnabled(!kbEnabled);
              saveKeys(!kbEnabled, kbBindings);
            }}
          />
          <Button
            tooltip="Rebind keys"
            tooltipPosition="left"
            icon="cog"
            selected={kbDialog}
            onClick={() => {
              setKbDialog(!kbDialog);
              setKbListening(null);
            }}
          />
          <Button
            tooltip="Undock"
            tooltipPosition="left"
            icon="sign-out-alt"
            // [CELADON-EDIT] - subshuttles fix
            disabled={
              !data.docked || data.docking || data.motheroutpost != null
            }
            // [/CELADON-EDIT] - subshuttles fix
            onClick={() => act('undock')}
          />
          <Button
            tooltip="Dock in Empty Space"
            tooltipPosition="left"
            icon="sign-in-alt"
            disabled={!flyable || speed}
            onClick={() => act('dock_empty')}
          />
          <Button
            tooltip={aiControls ? 'Disable AI Control' : 'Enable AI Control'}
            tooltipPosition="left"
            icon={aiControls ? 'toggle-on' : 'toggle-off'}
            color={aiControls ? 'green' : 'red'}
            disabled={aiUser}
            onClick={() => act('toggle_ai_control')}
          />
        </>
      }
    >
      {!!kbDialog && (
        <Section
          level={2}
          title="Key bindings"
          buttons={
            <Button
              icon="undo"
              content="Reset"
              onClick={() => {
                setKbBindings(DEFAULT_KEYBINDS);
                setKbListening(null);
                saveKeys(kbEnabled, DEFAULT_KEYBINDS);
              }}
            />
          }>
          <LabeledList>
            {Object.keys(ACTION_LABELS).map((id) => (
              <LabeledList.Item key={id} label={ACTION_LABELS[id]}>
                <Button
                  fluid
                  selected={kbListening === id}
                  content={
                    kbListening === id
                      ? 'Press a key (Esc: cancel)'
                      : keyLabel(kbBindings[id])
                  }
                  onClick={() => setKbListening(kbListening === id ? null : id)}
                />
              </LabeledList.Item>
            ))}
          </LabeledList>
        </Section>
      )}
      <LabeledControls>
        <LabeledControls.Item label="Direction" width={'100%'}>
          <Table collapsing>
            <Table.Row height={1}>
              <Table.Cell width={1}>
                <Button
                  icon="arrow-left"
                  iconRotation={45}
                  mb={1}
                  color={rotating === -1 && 'good'}
                  disabled={!flyable}
                  onClick={() => act('rotate_left')}
                />
              </Table.Cell>
              <Table.Cell width={1}>
                <Button
                  icon="arrow-up"
                  mb={1}
                  color={burnDirection === DIRECTIONS.north && 'good'}
                  disabled={!flyable}
                  onClick={() =>
                    act('change_heading', {
                      dir: DIRECTIONS.north,
                    })
                  }
                />
              </Table.Cell>
              <Table.Cell width={1}>
                <Button
                  icon="arrow-right"
                  iconRotation={-45}
                  mb={1}
                  color={rotating === 1 && 'good'}
                  disabled={!flyable}
                  onClick={() => act('rotate_right')}
                />
              </Table.Cell>
            </Table.Row>
            <Table.Row height={1}>
              <Table.Cell width={1}>
                <Button
                  tooltip={burnDirection === 0 ? 'Slow down' : 'Stop thrust'}
                  icon={
                    burnDirection === 0 || burnDirection === DIRECTIONS.stop
                      ? 'stop'
                      : 'pause'
                  }
                  mb={1}
                  color={burnDirection === DIRECTIONS.stop && 'good'}
                  disabled={!flyable || (burnDirection === 0 && !speed)}
                  onClick={() => act('stop')}
                />
              </Table.Cell>
              <Table.Cell width={1}>
                <Button
                  icon="arrow-down"
                  mb={1}
                  color={burnDirection === DIRECTIONS.south && 'good'}
                  disabled={!flyable}
                  onClick={() =>
                    act('change_heading', {
                      dir: DIRECTIONS.south,
                    })
                  }
                />
              </Table.Cell>
            </Table.Row>
          </Table>
        </LabeledControls.Item>
        <LabeledControls.Item label="Throttle">
          <Knob
            value={burnPercentage}
            minValue={1}
            step={1}
            maxValue={100}
            size={2}
            unit="%"
            onDrag={(e, value) =>
              act('change_burn_percentage', {
                percentage: value,
              })
            }
            animated
          />
          <NumberInput
            // [CELADON-EDIT] CELADON FIXES
            // value={(burnPercentage / 100) * estThrust * 500} // CELADON-EDIT - ORIGINAL
            value={(burnPercentage / 100) * estThrust * 1600}
            // [/CELADON-EDIT]
            minValue={0.01}
            step={0.01}
            // 5 times a second, 60 seconds in a minute (5 * 60 = 300)
            // [CELADON-EDIT] CELADON FIXES
            // maxValue={estThrust * 500} // CELADON-EDIT - ORIGINAL
            maxValue={estThrust * 1600}
            // [/CELADON-EDIT]
            unit="Gm/s²"
            onDrag={(e, value) =>
              act('change_burn_percentage', {
                // [CELADON-EDIT] CELADON FIXES
                // percentage: Math.round((value / (estThrust * 500)) * 100), // CELADON-EDIT - ORIGINAL
                percentage: Math.round((value / (estThrust * 1600)) * 100),
                // [/CELADON-EDIT]
              })
            }
            format={(value) => value.toFixed(2)}
            animated
            fluid
          />
        </LabeledControls.Item>
      </LabeledControls>
    </Section>
  </>
  );

};
// [/CELADON-EDIT]
