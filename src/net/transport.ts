import type { DataConnection, Peer as PeerT } from 'peerjs';
export interface Conn { send(m: unknown): void; close(): void; busy(): boolean; onData?: (m: any) => void; onClose?: () => void }
export interface Transport { onConn?: (c: Conn) => void; open(code: string): Promise<void>; dial(code: string): Promise<Conn>; close(): void }
const PREFIX = 'stillhour-b1-';
export const makeCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(6)); return [...r].map(x => A[x % A.length]).join(''); };
const ERR: Record<string, string> = { 'peer-unavailable': '방을 찾을 수 없습니다. 코드를 확인해 주세요.', network: '연결 서버에 닿지 못했습니다.', 'browser-incompatible': '이 브라우저는 온라인을 지원하지 않습니다.', 'unavailable-id': '방 코드가 겹쳤습니다. 다시 만들어 주세요.' };
const msg = (e: any) => new Error(ERR[e?.type] ?? '연결하지 못했습니다. 다른 통신망에서 시도해 주세요.');
function wrap(c: DataConnection): Conn { const o: Conn = { send: m => { if (c.open) c.send(JSON.stringify(m)); }, close: () => c.close(), busy: () => (c.dataChannel?.bufferedAmount ?? 0) > 200000 }; let done = false; const end = () => { if (!done) { done = true; o.onClose?.(); } }; c.on('data', d => { try { if (typeof d === 'string' && d.length < 400000) o.onData?.(JSON.parse(d)); } catch { /* 깨진 메시지는 버린다 */ } }); c.on('close', end); c.on('error', end); c.on('iceStateChanged', s => { if (s === 'failed' || s === 'disconnected') setTimeout(() => { const n = c.peerConnection?.iceConnectionState; if (n === 'failed' || n === 'disconnected' || n === 'closed') { c.close(); end(); } }, 4000); }); return o; }
export class PeerTransport implements Transport {
  onConn?: (c: Conn) => void; private peer: PeerT | null = null;
  private async make(id?: string) { const { Peer } = await import('peerjs'); return id ? new Peer(id) : new Peer(); }
  async open(code: string) { const p = this.peer = await this.make(PREFIX + code); await new Promise<void>((ok, no) => { const t = setTimeout(() => no(msg(0)), 15000); p.on('open', () => { clearTimeout(t); ok(); }); p.on('error', e => { clearTimeout(t); no(msg(e)); }); }); p.on('connection', c => c.on('open', () => this.onConn?.(wrap(c)))); p.on('disconnected', () => { setTimeout(() => { if (!p.destroyed) p.reconnect(); }, 3000); }); }
  async dial(code: string) { this.peer?.destroy(); const p = this.peer = await this.make(); return new Promise<Conn>((ok, no) => { const t = setTimeout(() => no(msg(0)), 20000); p.on('error', e => { clearTimeout(t); no(msg(e)); }); p.on('open', () => { const c = p.connect(PREFIX + code, { reliable: true, serialization: 'raw' }); c.on('open', () => { clearTimeout(t); ok(wrap(c)); }); }); }); }
  close() { this.peer?.destroy(); this.peer = null; }
}
/** 같은 브라우저의 탭끼리 연결하는 시험용 통로 (?net=local) */
export class TabTransport implements Transport {
  onConn?: (c: Conn) => void; private ch: BroadcastChannel[] = [];
  private pipe(name: string, me: string) { const b = new BroadcastChannel(name); this.ch.push(b); const o: Conn = { send: m => b.postMessage({ f: me, m: JSON.stringify(m) }), close: () => { b.postMessage({ f: me, x: 1 }); setTimeout(() => b.close(), 50); }, busy: () => false }; b.onmessage = e => { if (e.data.f === me) return; if (e.data.x) o.onClose?.(); else o.onData?.(JSON.parse(e.data.m)); }; return o; }
  async open(code: string) { const b = new BroadcastChannel(PREFIX + code); this.ch.push(b); b.onmessage = e => { if (e.data.dial) { this.onConn?.(this.pipe(e.data.dial, 'h')); b.postMessage({ ok: e.data.dial }); } }; }
  dial(code: string) { return new Promise<Conn>((ok, no) => { const id = 'c' + Math.random(), b = new BroadcastChannel(PREFIX + code); this.ch.push(b); const t = setTimeout(() => no(msg({ type: 'peer-unavailable' })), 3000); b.onmessage = e => { if (e.data.ok === id) { clearTimeout(t); ok(this.pipe(id, 'g')); } }; b.postMessage({ dial: id }); }); }
  close() { this.ch.forEach(c => { try { c.close(); } catch { /* 이미 닫힘 */ } }); this.ch = []; }
}
export const makeTransport = (): Transport => new URLSearchParams(location.search).get('net') === 'local' ? new TabTransport() : new PeerTransport();
