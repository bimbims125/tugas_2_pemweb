export const TrackingApp = {
	name: "TrackingApp",
	props: {
		tracking: {
			type: Object,
			default: () => ({}),
		},
		pengirimanList: {
			type: Array,
			default: () => [],
		},
		paketList: {
			type: Array,
			default: () => [],
		},
	},
	data() {
		return {
			trackingQuery: "",
			statusMessage: "",
			form: {
				kode: "",
				nim: "",
				nama: "",
				status: "Diproses",
				ekspedisi: "",
				tanggalKirim: new Date().toISOString().split("T")[0],
				paket: "",
				total: 0,
			},
			errors: {},
		};
	},
	computed: {
		trackingList() {
			return Object.entries(this.tracking || {}).map(([kode, data]) => ({
				kode,
				...data,
			}));
		},
		trackingFiltered() {
			const query = this.trackingQuery.trim().toLowerCase();
			if (!query) {
				return this.trackingList;
			}
			return this.trackingList.filter((item) => {
				return (
					item.kode.toLowerCase().includes(query) ||
					item.nama.toLowerCase().includes(query) ||
					item.nim.toLowerCase().includes(query)
				);
			});
		},
		selectedPaketDetails() {
			if (!this.form.paket) return null;
			return this.paketList.find((p) => p.kode === this.form.paket);
		},
	},
	watch: {
		trackingQuery(newValue) {
			this.statusMessage = newValue ? "Filter tracking aktif." : "";
		},
		"form.paket"(newKode) {
			const pkt = this.paketList.find((p) => p.kode === newKode);
			if (pkt) {
				this.form.total = pkt.harga;
			} else {
				this.form.total = 0;
			}
		},
	},
	mounted() {
		this.generateDONumber();
	},
	methods: {
		generateDONumber() {
			const year = new Date().getFullYear();
			// Find max sequence number for the current year
			let maxSeq = 0;
			for (const kode in this.tracking) {
				if (kode.startsWith(`DO${year}-`)) {
					const seq = parseInt(kode.split("-")[1], 10);
					if (seq > maxSeq) {
						maxSeq = seq;
					}
				}
			}
			const nextSeq = (maxSeq + 1).toString().padStart(4, "0");
			this.form.kode = `DO${year}-${nextSeq}`;
		},
		formatRupiah(value) {
			return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
		},
		validateForm() {
			const errors = {};
			if (!this.form.kode.trim()) errors.kode = "Kode DO wajib diisi.";
			if (!this.form.nama.trim()) errors.nama = "Nama wajib diisi.";
			if (!this.form.nim.trim()) errors.nim = "NIM wajib diisi.";
			if (!this.form.ekspedisi.trim()) errors.ekspedisi = "Ekspedisi wajib diisi.";
			if (!this.form.tanggalKirim) errors.tanggalKirim = "Tanggal wajib diisi.";
			if (!this.form.paket.trim()) errors.paket = "Paket wajib diisi.";
			if (!this.form.total || Number(this.form.total) <= 0) errors.total = "Total tidak valid.";
			
			this.errors = errors;
			return Object.keys(errors).length === 0;
		},
		addDO() {
			if (!this.validateForm()) {
				this.statusMessage = "Periksa form, masih ada data yang kosong.";
				return;
			}
			
			// Tambahkan record ke objek tracking
			this.tracking[this.form.kode.trim()] = {
				nim: this.form.nim.trim(),
				nama: this.form.nama.trim(),
				status: this.form.status,
				ekspedisi: this.form.ekspedisi.trim(),
				tanggalKirim: this.form.tanggalKirim,
				paket: this.form.paket.trim(),
				total: Number(this.form.total),
				perjalanan: [
					{ 
						waktu: new Date().toLocaleString("id-ID").replace(/\./g, ':'), 
						keterangan: "DO diterbitkan, menuggu pickup" 
					}
				]
			};

			// Reset form
			this.form = {
				kode: "",
				nim: "",
				nama: "",
				status: "Diproses",
				ekspedisi: "",
				tanggalKirim: new Date().toISOString().split("T")[0],
				paket: "",
				total: 0,
			};
			this.generateDONumber();
			this.errors = {};
			this.statusMessage = "Data DO berhasil ditambahkan.";
		}
	},
	template: `
		<section class="section-card">
			<div class="section-head">
				<div>
					<span class="badge">TRACKING</span>
					<h1>Status Pengiriman DO</h1>
					<p class="muted">Pantau posisi terkini dan riwayat perjalanan paket.</p>
				</div>
				<div class="head-actions">
					<span class="chip">Total DO: {{ trackingList.length }}</span>
					<span class="chip">Dalam proses: {{ trackingFiltered.length }}</span>
				</div>
			</div>

			<div class="filters">
				<div class="input-group">
					<label>Search</label>
					<input v-model="trackingQuery" type="text" placeholder="Cari kode DO / nama / NIM" />
				</div>
				<p class="hint" v-show="statusMessage" v-text="statusMessage"></p>
			</div>

			<div class="tracking-grid">
				<article v-for="item in trackingFiltered" :key="item.kode" class="tracking-card">
					<div class="tracking-head">
						<div>
							<div class="mono">{{ item.kode }}</div>
							<div class="tracking-name" v-text="item.nama"></div>
							<div class="muted" v-text="item.nim"></div>
						</div>
						<span class="status" :class="{ 'status-low': item.status !== 'Dalam Perjalanan' }">
							{{ item.status }}
						</span>
					</div>
					<p class="hint" v-if="item.status === 'Dalam Perjalanan'">Paket masih bergerak.</p>
					<p class="hint" v-else>Menunggu update selanjutnya.</p>
					<div class="tracking-meta">
						<div><strong>Ekspedisi:</strong> {{ item.ekspedisi }}</div>
						<div><strong>Tanggal:</strong> {{ item.tanggalKirim }}</div>
						<div><strong>Paket:</strong> {{ item.paket }}</div>
						<div><strong>Total:</strong> {{ formatRupiah(item.total) }}</div>
					</div>
					<ul class="tracking-list">
						<li v-for="step in item.perjalanan" :key="step.waktu">
							<span class="mono">{{ step.waktu }}</span>
							{{ step.keterangan }}
						</li>
					</ul>
				</article>
			</div>

			<form class="stock-form" @submit.prevent="addDO">
				<h3 style="margin-top:0; font-family: 'Space Grotesk', sans-serif;">Tambah DO Baru</h3>
				<div class="form-grid">
					<div class="input-group">
						<label>Kode DO</label>
						<input v-model.trim="form.kode" type="text" readonly style="background: rgba(16, 20, 31, 0.04); cursor: not-allowed;" />
						<span v-if="errors.kode" class="error">{{ errors.kode }}</span>
					</div>
					<div class="input-group">
						<label>NIM</label>
						<input v-model.trim="form.nim" type="text" placeholder="123456789" />
						<span v-if="errors.nim" class="error">{{ errors.nim }}</span>
					</div>
					<div class="input-group">
						<label>Nama Mahasiswa</label>
						<input v-model.trim="form.nama" type="text" placeholder="Nama lengkap" />
						<span v-if="errors.nama" class="error">{{ errors.nama }}</span>
					</div>
					<div class="input-group">
						<label>Ekspedisi</label>
						<select v-model="form.ekspedisi">
							<option value="">Pilih Ekspedisi</option>
							<option v-for="ekspedisi in pengirimanList" :key="ekspedisi.kode" :value="ekspedisi.nama">
								{{ ekspedisi.nama }}
							</option>
						</select>
						<span v-if="errors.ekspedisi" class="error">{{ errors.ekspedisi }}</span>
					</div>
					<div class="input-group">
						<label>Tanggal Kirim</label>
						<input v-model="form.tanggalKirim" type="date" />
						<span v-if="errors.tanggalKirim" class="error">{{ errors.tanggalKirim }}</span>
					</div>
					<div class="input-group">
						<label>Paket</label>
						<select v-model="form.paket">
							<option value="">Pilih Paket</option>
							<option v-for="paket in paketList" :key="paket.kode" :value="paket.kode">
								{{ paket.kode }} - {{ paket.nama }}
							</option>
						</select>
						<span v-if="errors.paket" class="error">{{ errors.paket }}</span>
						<div v-if="selectedPaketDetails" style="margin-top: 8px; padding: 8px; background: rgba(16, 20, 31, 0.04); border-radius: 8px; font-size: 12px;">
							<strong>Isi Paket:</strong>
							<ul style="margin: 4px 0 0 0; padding-left: 16px;">
								<li v-for="isi in selectedPaketDetails.isi" :key="isi">{{ isi }}</li>
							</ul>
						</div>
					</div>
					<div class="input-group">
						<label>Total Harga</label>
						<input v-model.number="form.total" type="number" min="0" readonly style="background: rgba(16, 20, 31, 0.04); cursor: not-allowed;" />
						<span v-if="errors.total" class="error">{{ errors.total }}</span>
					</div>
					<div class="input-group">
						<label>Status</label>
						<select v-model="form.status">
							<option value="Diproses">Diproses</option>
							<option value="Dalam Perjalanan">Dalam Perjalanan</option>
							<option value="Terkirim">Terkirim</option>
						</select>
					</div>
				</div>
				<div class="form-actions">
					<button type="submit" class="primary">Simpan DO</button>
					<span class="helper">Item akan ditambahkan ke daftar tracking di atas.</span>
				</div>
			</form>
		</section>
	`,
};
