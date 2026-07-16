import { useCallback, useEffect, useState } from 'react'
import './index.css'
import { ApiError } from './shared/api/problemDetails'
import { orderApi } from './features/orders/api/orderApi'
import type { CreateOrderRequest, OrderDetailResponse, OrderListItemResponse, OrderStatus } from './features/orders/api/orderTypes'
import { customerApi, type CustomerDetail, type CustomerListItem } from './features/customers/customerApi'
import { alertApi, type AlertItem, type AlertStatus } from './features/alerts/alertApi'
import { catalogApi, type Product, type ProductVariant } from './features/catalog/catalogApi'
import { reconciliationApi, type ReconciliationItem } from './features/reconciliation/reconciliationApi'

type View = 'dashboard' | 'orders' | 'reconciliation' | 'customers' | 'alerts' | 'settings'
const labels: Record<View, string> = { dashboard: 'Bảng điều khiển', orders: 'Sổ đơn hàng', reconciliation: 'Đối soát tài chính', customers: 'Khách hàng', alerts: 'Cảnh báo', settings: 'Cấu hình' }
const navIcons: Record<View, string> = {
  dashboard: 'M3 13h8V3H3v10Zm10 8h8V11h-8v10ZM3 21h8v-6H3v6Zm10-12h8V3h-8v6Z',
  orders: 'M3 3h2l2.4 11.2a2 2 0 0 0 2 1.6h7.8a2 2 0 0 0 2-1.6L21 7H6M10 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm9 0a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z',
  reconciliation: 'M4 3h16v18H4V3Zm0 5h16M8 12h2m4 0h2m-8 4h2m4 0h2',
  customers: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm13 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75',
  alerts: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Zm0-13v4m0 4h.01',
  settings: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.4-3.5a7.8 7.8 0 0 0-.1-1l2-1.6-2-3.4-2.5 1a8 8 0 0 0-1.7-1L14.7 3h-4l-.4 3a8 8 0 0 0-1.7 1L6.1 6 4 9.4 6.1 11a7.8 7.8 0 0 0 0 2L4 14.6 6.1 18l2.5-1a8 8 0 0 0 1.7 1l.4 3h4l.4-3a8 8 0 0 0 1.7-1l2.5 1 2-3.4-2-1.6c.1-.3.1-.7.1-1Z',
}
const displayLabels: Record<string, string> = {
  Draft: 'Đơn nháp', Confirmed: 'Đã xác nhận', Preparing: 'Đang chuẩn bị', ReadyForDelivery: 'Sẵn sàng giao',
  Closed: 'Đã đóng', Cancelled: 'Đã hủy', Unassigned: 'Chưa phân công', Assigned: 'Đã phân công',
  PickedUp: 'Đã lấy hàng', InTransit: 'Đang giao', Delivered: 'Đã giao', Returned: 'Đã trả hàng',
  Unpaid: 'Chưa thanh toán', PendingReconciliation: 'Chờ đối soát', Paid: 'Đã thanh toán',
  PartiallyPaid: 'Thanh toán một phần', Disputed: 'Đang tranh chấp', NotRequired: 'Không cần thanh toán',
  Open: 'Đang mở', Verified: 'Đã xác minh', Dismissed: 'Đã bác bỏ', Resolved: 'Đã xử lý',
  Info: 'Thông tin', Attention: 'Cần chú ý', Medium: 'Trung bình', High: 'Cao', Blocked: 'Đã chặn',
  Active: 'Đang hoạt động', Inactive: 'Ngừng hoạt động',
  CustomerReportedPaid: 'Khách báo đã thanh toán', CourierReportedCollected: 'Người giao hàng báo đã thu',
  Refunded: 'Đã hoàn tiền', WrittenOff: 'Đã xử lý công nợ',
}

function message(error: unknown) {
  return error instanceof ApiError ? `${error.problem.code ? `[${error.problem.code}] ` : ''}${error.message}` : 'Không thể kết nối máy chủ. Vui lòng thử lại.'
}

function App() {
  const [view, setView] = useState<View>('dashboard')
  const [notice, setNotice] = useState<{ kind: 'ok' | 'error'; text: string }>()
  const show = useCallback((text: string, kind: 'ok' | 'error' = 'ok') => { setNotice({ text, kind }); window.setTimeout(() => setNotice(undefined), 4000) }, [])

  return <div className="app">
    {notice && <div className={`toast ${notice.kind}`}>{notice.text}</div>}
    <header className="topbar"><div className="topbar-inner"><div className="brand"><span>PF</span><div><div className="brand-line"><b>PateFlow</b><em>LIVE</em></div><small>Hệ thống quản lý đơn pate &amp; đối soát</small></div></div><div className="role"><span className="role-dot"/>Chủ Shop / Quản lý</div></div></header>
    <div className="workspace">
      <aside className="sidebar"><div><div className="sidebar-summary"><small>TRẠNG THÁI HỆ THỐNG</small><b><span/>Dữ liệu thật</b><p>Kết nối API vận hành</p></div><nav>{(Object.keys(labels) as View[]).map(key => <button key={key} className={view === key ? 'active' : ''} onClick={() => setView(key)}><svg className="nav-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={navIcons[key]}/></svg><span>{labels[key]}</span></button>)}</nav></div><div className="sidebar-user"><span>AD</span><div><b>Chủ cửa hàng</b><small>Quyền quản lý</small></div></div></aside>
      <main className="content">
        {view === 'dashboard' && <Dashboard onNavigate={setView}/>} 
        {view === 'orders' && <Orders show={show}/>} 
        {view === 'reconciliation' && <Reconciliation show={show}/>}
        {view === 'customers' && <Customers show={show}/>} 
        {view === 'alerts' && <Alerts show={show}/>} 
        {view === 'settings' && <Catalog show={show}/>} 
      </main>
    </div>
  </div>
}

function Page({ title, description, actions, children }: { title: string; description: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return <section><div className="page-head"><div><h1>{title}</h1><p>{description}</p></div>{actions}</div>{children}</section>
}

function Dashboard({ onNavigate }: { onNavigate: (view: View) => void }) {
  const cards: { view: View; label: string; text: string }[] = [
    { view: 'orders', label: 'Đơn hàng', text: 'Tra cứu, tạo và xử lý vòng đời đơn' },
    { view: 'customers', label: 'Khách hàng', text: 'Hồ sơ, địa chỉ và quyết định chặn nhận đơn' },
    { view: 'alerts', label: 'Cảnh báo', text: 'Đang mở, đã xác minh, đã bác bỏ, đã xử lý' },
    { view: 'reconciliation', label: 'Đối soát tài chính', text: 'Tiền dự kiến, tiền báo thu và quyết định xử lý' },
    { view: 'settings', label: 'Cấu hình', text: 'Sản phẩm, mã hàng, giá và trạng thái hoạt động' },
  ]
  return <Page title="Bảng điều khiển" description="Các khu vực vận hành đã kết nối với máy chủ."><div className="metric-grid">{cards.map(card => <button className="metric" key={card.view} onClick={() => onNavigate(card.view)}><small>{card.label}</small><b>Đi tới</b><p>{card.text}</p></button>)}</div><div className="info-panel"><b>Phạm vi hiện tại</b><p>Các chỉ số tổng hợp đang chờ nguồn dữ liệu báo cáo. Giao diện không hiển thị số liệu mẫu để tránh nhầm với dữ liệu thật.</p></div></Page>
}

function Orders({ show }: { show: (text: string, kind?: 'ok' | 'error') => void }) {
  const [items, setItems] = useState<OrderListItemResponse[]>([]); const [order, setOrder] = useState<OrderDetailResponse>(); const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState(''); const [status, setStatus] = useState<'' | OrderStatus>(''); const [creating, setCreating] = useState(false); const [products, setProducts] = useState<Product[]>([])
  const [form, setForm] = useState({ customerName: '', phone: '', deliveryAddress: '', variantId: '', quantity: 1 })
  const load = useCallback(async () => { setLoading(true); try { setItems((await orderApi.list(search, status || undefined)).items) } catch (e) { show(message(e), 'error') } finally { setLoading(false) } }, [search, status, show])
  useEffect(() => { void load() }, [load])
  const open = async (id: string) => { try { setOrder(await orderApi.getById(id)) } catch (e) { show(message(e), 'error') } }
  const beginCreate = async () => { try { const catalog = await catalogApi.list(); setProducts(catalog); const first = catalog.flatMap(x => x.variants).find(x => x.isActive); setForm(x => ({ ...x, variantId: first?.id ?? '' })); setCreating(true); setOrder(undefined) } catch (e) { show(message(e), 'error') } }
  const create = async () => { const variants = products.flatMap(x => x.variants); const variant = variants.find(x => x.id === form.variantId); if (!variant || !form.customerName.trim() || !form.phone.trim() || !form.deliveryAddress.trim() || form.quantity < 1) return show('Vui lòng nhập đủ thông tin đơn hàng.', 'error'); const request: CreateOrderRequest = { customerName: form.customerName, phone: form.phone, deliveryAddress: form.deliveryAddress, items: [{ productVariantId: variant.id, sku: variant.sku, productName: variant.name, quantity: form.quantity, unitPrice: variant.price }] }; try { const result = await orderApi.create(request); setOrder(result); setCreating(false); await load(); show('Đã tạo đơn nháp theo giá danh mục hiện hành.') } catch (e) { show(message(e), 'error') } }
  const command = async (action: 'confirm'|'prepare'|'ready'|'cancel'|'close') => { if (!order) return; try { let next: OrderDetailResponse; if (action === 'cancel') { const reason = window.prompt('Lý do hủy đơn:'); if (!reason?.trim()) return; next = await orderApi.cancel(order.id, order.version, reason) } else { const actionName = { confirm: 'xác nhận đơn', prepare: 'bắt đầu chuẩn bị', ready: 'chuyển sang sẵn sàng giao', close: 'đóng đơn' }[action]; if (!window.confirm(`Xác nhận ${actionName} ${order.code}?`)) return; next = action === 'confirm' ? await orderApi.confirm(order.id, order.version) : action === 'prepare' ? await orderApi.startPreparing(order.id, order.version) : action === 'ready' ? await orderApi.markReady(order.id, order.version) : await orderApi.close(order.id, order.version) } setOrder(next); await load(); show('Đã cập nhật trạng thái đơn hàng.') } catch (e) { show(message(e), 'error') } }
  const actionButtons = order && <div className="actions order-actions">{order.status === 'Draft' && <button className="primary" onClick={() => void command('confirm')}>Xác nhận đơn</button>}{order.status === 'Confirmed' && <button className="primary" onClick={() => void command('prepare')}>Bắt đầu chuẩn bị</button>}{order.status === 'Preparing' && <button className="primary" onClick={() => void command('ready')}>Sẵn sàng giao</button>}{['Draft','Confirmed','Preparing'].includes(order.status) && <button className="danger" onClick={() => void command('cancel')}>Hủy đơn</button>}{order.status === 'ReadyForDelivery' && <button onClick={() => void command('close')}>Đóng đơn</button>}</div>
  return <Page title="Đơn hàng" description="Danh sách, tạo mới, chi tiết và chuyển trạng thái bằng dữ liệu thật." actions={<div className="inline-form"><button className="primary" onClick={() => void beginCreate()}>Tạo đơn</button><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Mã, tên hoặc số điện thoại"/><select value={status} onChange={e => setStatus(e.target.value as ''|OrderStatus)}><option value="">Mọi trạng thái</option>{['Draft','Confirmed','Preparing','ReadyForDelivery','Closed','Cancelled'].map(x => <option key={x} value={x}>{displayLabels[x]}</option>)}</select></div>}>
    <div className="split orders-split"><div className="list-panel">{loading ? <State text="Đang tải đơn hàng…"/> : items.length === 0 ? <State text="Không có đơn phù hợp."/> : items.map(x => <button className={`list-row ${order?.id === x.id ? 'selected' : ''}`} key={x.id} onClick={() => void open(x.id)}><div><b>{x.code}</b><small>{x.customerName} · {money(x.totalAmount)}</small></div><Status value={x.status}/></button>)}</div><div>
      {creating ? <div className="detail-card create-form"><h2>Tạo đơn mới</h2><label>Tên khách<input value={form.customerName} onChange={e => setForm({...form, customerName:e.target.value})}/></label><label>Số điện thoại<input value={form.phone} onChange={e => setForm({...form, phone:e.target.value})}/></label><label>Địa chỉ<textarea value={form.deliveryAddress} onChange={e => setForm({...form, deliveryAddress:e.target.value})}/></label><label>Mã hàng<select value={form.variantId} onChange={e => setForm({...form, variantId:e.target.value})}>{products.filter(p => p.isActive).flatMap(p => p.variants.filter(v => v.isActive)).map(v => <option key={v.id} value={v.id}>{v.sku} · {v.name} · {money(v.price)}</option>)}</select></label><label>Số lượng<input type="number" min="1" value={form.quantity} onChange={e => setForm({...form, quantity:Number(e.target.value)})}/></label><div className="actions"><button onClick={() => setCreating(false)}>Hủy</button><button className="primary" onClick={() => void create()}>Lưu đơn nháp</button></div></div> : !order ? <State text="Chọn một đơn hoặc tạo đơn mới."/> : <div className="detail-card"><div className="detail-title"><div><small>{order.code}</small><h2>{order.customerName}</h2></div><Status value={order.status}/></div><div className="facts"><Fact label="Điện thoại" value={order.phone}/><Fact label="Địa chỉ" value={order.deliveryAddress}/><Fact label="Giao hàng" value={displayLabels[order.deliveryStatus] ?? order.deliveryStatus}/><Fact label="Thanh toán" value={displayLabels[order.paymentStatus] ?? order.paymentStatus}/><Fact label="Tổng tiền" value={money(order.totalAmount)}/><Fact label="Phiên bản dữ liệu" value={String(order.version)}/></div>{actionButtons}<table><thead><tr><th>Mã hàng</th><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>{order.items.map(x => <tr key={x.id}><td>{x.sku}</td><td>{x.productName}</td><td>{x.quantity}</td><td>{money(x.unitPrice)}</td><td>{money(x.lineTotal)}</td></tr>)}</tbody></table></div>}
    </div></div>
  </Page>
}

function Customers({ show }: { show: (text: string, kind?: 'ok' | 'error') => void }) {
  const [items, setItems] = useState<CustomerListItem[]>([]); const [selected, setSelected] = useState<CustomerDetail>(); const [search, setSearch] = useState(''); const [loading, setLoading] = useState(true)
  const load = useCallback(async () => { setLoading(true); try { setItems(await customerApi.list(search)) } catch (e) { show(message(e), 'error') } finally { setLoading(false) } }, [search, show])
  useEffect(() => { void load() }, [load])
  const open = async (id: string) => { try { setSelected(await customerApi.get(id)) } catch (e) { show(message(e), 'error') } }
  const toggle = async () => { if (!selected) return; const promptText = selected.isBlocked ? 'Lý do gỡ chặn' : 'Lý do chặn'; const reason = window.prompt(`${promptText} (tối thiểu 5 ký tự):`); if (!reason || reason.trim().length < 5) return show('Lý do phải có ít nhất 5 ký tự.', 'error'); if (!window.confirm(`Xác nhận ${selected.isBlocked ? 'gỡ chặn' : 'chặn'} khách hàng?`)) return; try { const updated = selected.isBlocked ? await customerApi.unblock(selected.id, reason) : await customerApi.block(selected.id, reason); setSelected(updated); await load(); show('Đã cập nhật khách hàng và ghi nhật ký kiểm toán.') } catch (e) { show(message(e), 'error') } }
  return <Page title="Khách hàng" description="Tra cứu hồ sơ, địa chỉ và block/unblock có kiểm soát." actions={<div className="inline-form"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Tên hoặc số điện thoại"/><button onClick={() => void load()}>Tìm</button></div>}><div className="split"> <div className="list-panel">{loading ? <State text="Đang tải…"/> : items.length === 0 ? <State text="Không có khách hàng phù hợp."/> : items.map(x => <button className={`list-row ${selected?.id === x.id ? 'selected' : ''}`} key={x.id} onClick={() => void open(x.id)}><div><b>{x.name}</b><small>{x.phone}</small></div><Status value={x.isBlocked ? 'Blocked' : 'Active'}/></button>)}</div><div>{!selected ? <State text="Chọn khách hàng để xem chi tiết."/> : <div className="detail-card"><div className="detail-title"><div><small>Khách hàng</small><h2>{selected.name}</h2></div><Status value={selected.isBlocked ? 'Blocked' : 'Active'}/></div><div className="facts"><Fact label="Điện thoại" value={selected.phone}/><Fact label="Lý do chặn" value={selected.blockReason || '—'}/></div><h3>Địa chỉ</h3>{selected.addresses.length ? selected.addresses.map(a => <p className="address" key={a.id}>{a.isDefault ? 'Mặc định · ' : ''}{a.addressLine}</p>) : <p className="muted">Chưa có địa chỉ.</p>}<button className={selected.isBlocked ? 'primary' : 'danger'} onClick={toggle}>{selected.isBlocked ? 'Gỡ chặn' : 'Chặn nhận đơn'}</button></div>}</div></div></Page>
}

function Alerts({ show }: { show: (text: string, kind?: 'ok' | 'error') => void }) {
  const [items, setItems] = useState<AlertItem[]>([]); const [filter, setFilter] = useState<'' | AlertStatus>(''); const [loading, setLoading] = useState(true)
  const load = useCallback(async () => { setLoading(true); try { setItems(await alertApi.list(filter || undefined)) } catch (e) { show(message(e), 'error') } finally { setLoading(false) } }, [filter, show])
  useEffect(() => { void load() }, [load])
  const act = async (item: AlertItem, action: 'verify' | 'dismiss' | 'resolve') => { try { if (action === 'verify') await alertApi.verify(item.id); else { const resolution = window.prompt('Kết quả xử lý (tối thiểu 5 ký tự):'); if (!resolution || resolution.trim().length < 5) return show('Kết quả xử lý phải có ít nhất 5 ký tự.', 'error'); const actionName = action === 'dismiss' ? 'bác bỏ' : 'hoàn tất xử lý'; if (!window.confirm(`Xác nhận ${actionName} cảnh báo? Bản ghi gốc sẽ được giữ lại.`)) return; await alertApi[action](item.id, resolution) } await load(); show('Đã cập nhật trạng thái cảnh báo.') } catch (e) { show(message(e), 'error') } }
  return <Page title="Cảnh báo" description="Quy tắc chỉ tạo tín hiệu; không tự động chặn khách hàng." actions={<select value={filter} onChange={e => setFilter(e.target.value as '' | AlertStatus)}><option value="">Tất cả trạng thái</option>{['Open','Verified','Dismissed','Resolved'].map(x => <option key={x} value={x}>{displayLabels[x]}</option>)}</select>}>{loading ? <State text="Đang tải cảnh báo…"/> : items.length === 0 ? <State text="Không có cảnh báo ở trạng thái này."/> : <div className="card-grid">{items.map(x => { const closed = x.status === 'Dismissed' || x.status === 'Resolved'; return <article className="alert-card" key={x.id}><div className="detail-title"><div><small>{x.type}</small><h2>{x.reason}</h2></div><Status value={x.severity}/></div><p className="muted">{new Date(x.createdAt).toLocaleString('vi-VN')}</p>{x.resolution && <p className="resolution"><b>Kết quả:</b> {x.resolution}</p>}<div className="actions"><Status value={x.status}/>{!closed && <>{x.status === 'Open' && <button onClick={() => void act(x, 'verify')}>Xác minh</button>}<button onClick={() => void act(x, 'dismiss')}>Bác bỏ</button><button className="primary" onClick={() => void act(x, 'resolve')}>Đã xử lý</button></>}</div></article> })}</div>}</Page>
}

function Reconciliation({ show }: { show: (text: string, kind?: 'ok' | 'error') => void }) {
  const [items, setItems] = useState<ReconciliationItem[]>([])
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    setLoading(true)
    try { setItems(await reconciliationApi.list()) }
    catch (e) { show(message(e), 'error') }
    finally { setLoading(false) }
  }, [show])
  useEffect(() => { void load() }, [load])

  const reconcile = async (item: ReconciliationItem, action: 'confirm' | 'partial' | 'dispute') => {
    const reconcilerId = window.prompt('Mã định danh người đối soát (GUID):')
    if (!reconcilerId?.trim()) return
    const amountText = window.prompt('Số tiền xác nhận:', String(item.reportedAmount))
    const amount = Number(amountText)
    const reason = window.prompt('Lý do xử lý (tối thiểu 5 ký tự):')
    if (!Number.isFinite(amount) || amount < 0 || !reason || reason.trim().length < 5) {
      return show('Số tiền hoặc lý do xử lý không hợp lệ.', 'error')
    }
    const actionName = action === 'confirm' ? 'xác nhận đã thanh toán' : action === 'partial' ? 'xác nhận thanh toán một phần' : 'đánh dấu tranh chấp'
    if (!window.confirm(`Xác nhận ${actionName} cho báo cáo thanh toán này?`)) return
    const request = { reconcilerId: reconcilerId.trim(), amount, reason: reason.trim() }
    try {
      if (action === 'confirm') await reconciliationApi.confirm(item.paymentReportId, request)
      else if (action === 'partial') await reconciliationApi.markPartial(item.paymentReportId, request)
      else await reconciliationApi.dispute(item.paymentReportId, request)
      await load()
      show('Đã cập nhật kết quả đối soát.')
    } catch (e) { show(message(e), 'error') }
  }

  return <Page title="Đối soát tài chính" description="Kiểm tra tiền dự kiến, tiền báo thu và đưa ra quyết định đối soát.">
    {loading ? <State text="Đang tải dữ liệu đối soát…"/> : items.length === 0 ? <State text="Chưa có báo cáo thanh toán cần đối soát."/> :
      <div className="catalog-list">{items.map(item => <article className="detail-card" key={item.id}>
        <div className="detail-title"><div><small>Đơn hàng {item.orderId}</small><h2>Báo cáo thanh toán</h2></div><Status value={item.decision}/></div>
        <div className="facts"><Fact label="Tiền dự kiến" value={money(item.expectedAmount)}/><Fact label="Tiền báo thu" value={money(item.reportedAmount)}/><Fact label="Tiền đã xác nhận" value={money(item.confirmedAmount)}/><Fact label="Thời điểm tạo" value={new Date(item.createdAt).toLocaleString('vi-VN')}/></div>
        {item.reason && <p className="resolution"><b>Lý do:</b> {item.reason}</p>}
        <div className="actions"><button className="primary" onClick={() => void reconcile(item, 'confirm')}>Xác nhận đã thanh toán</button><button onClick={() => void reconcile(item, 'partial')}>Thanh toán một phần</button><button className="danger" onClick={() => void reconcile(item, 'dispute')}>Đánh dấu tranh chấp</button></div>
      </article>)}</div>}
  </Page>
}

function Catalog({ show }: { show: (text: string, kind?: 'ok' | 'error') => void }) {
  const [items, setItems] = useState<Product[]>([]); const [loading, setLoading] = useState(true)
  const load = useCallback(async () => { setLoading(true); try { setItems(await catalogApi.list()) } catch (e) { show(message(e), 'error') } finally { setLoading(false) } }, [show])
  useEffect(() => { void load() }, [load])
  const price = async (v: ProductVariant) => { const raw = window.prompt(`Giá mới cho ${v.sku}:`, String(v.price)); if (!raw) return; const value = Number(raw); const reason = window.prompt('Lý do đổi giá (tối thiểu 5 ký tự):'); if (!Number.isFinite(value) || value < 0 || !reason || reason.trim().length < 5) return show('Giá hoặc lý do không hợp lệ.', 'error'); if (!window.confirm(`Đổi giá ${v.sku}: ${money(v.price)} → ${money(value)}? Đơn cũ không bị ảnh hưởng.`)) return; try { await catalogApi.updateVariant(v, value, reason); await load(); show('Đã đổi giá và ghi nhật ký giá trị trước và sau.') } catch (e) { show(message(e), 'error') } }
  const toggle = async (v: ProductVariant) => { const action = v.isActive ? 'ngừng hoạt động' : 'kích hoạt'; const reason = window.prompt(`Lý do ${action} mã hàng:`); if (!reason || reason.trim().length < 5) return show('Lý do phải có ít nhất 5 ký tự.', 'error'); if (!window.confirm(`Xác nhận ${action} mã hàng ${v.sku}?`)) return; try { await catalogApi.setVariantActive(v.id, !v.isActive, reason); await load(); show('Đã cập nhật trạng thái mã hàng.') } catch (e) { show(message(e), 'error') } }
  return <Page title="Danh mục và giá" description="Quản lý sản phẩm, mã hàng, giá và trạng thái hoạt động; tồn kho nằm ngoài phạm vi hiện tại.">{loading ? <State text="Đang tải danh mục…"/> : items.length === 0 ? <State text="Chưa có sản phẩm."/> : <div className="catalog-list">{items.map(p => <article className="detail-card" key={p.id}><div className="detail-title"><div><small>Sản phẩm</small><h2>{p.name}</h2></div><Status value={p.isActive ? 'Active' : 'Inactive'}/></div><table><thead><tr><th>Mã hàng</th><th>Quy cách</th><th>Giá</th><th>Trạng thái</th><th></th></tr></thead><tbody>{p.variants.map(v => <tr key={v.id}><td><b>{v.sku}</b></td><td>{v.name} · {v.unit}</td><td>{money(v.price)}</td><td><Status value={v.isActive ? 'Active' : 'Inactive'}/></td><td className="row-actions"><button onClick={() => void price(v)}>Đổi giá</button><button onClick={() => void toggle(v)}>{v.isActive ? 'Ngừng hoạt động' : 'Kích hoạt'}</button></td></tr>)}</tbody></table></article>)}</div>}</Page>
}

function Status({ value }: { value: string }) { return <span className={`status s-${value.toLowerCase()}`}>{displayLabels[value] ?? value}</span> }
function Fact({ label, value }: { label: string; value: string }) { return <div><small>{label}</small><b>{value}</b></div> }
function State({ text }: { text: string }) { return <div className="state">{text}</div> }
const money = (value: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

export default App
