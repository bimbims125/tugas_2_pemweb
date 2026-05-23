export const StockApp = {
	name: "StockApp",
	props: {
		stok: {
			type: Array,
			default: () => [],
		},
		upbjjList: {
			type: Array,
			default: () => [],
		},
		kategoriList: {
			type: Array,
			default: () => [],
		},
	},
	data() {
		return {
			stockQuery: "",
			selectedKategori: "",
			selectedUpbjj: "",
			showLowOnly: false,
			statusMessage: "",
			lastStockCount: 0,
			updateKey: 0,
			form: {
				kode: "",
				judul: "",
				kategori: "",
				upbjj: "",
				lokasiRak: "",
				harga: "",
				qty: "",
				safety: "",
				catatan: "",
			},
			errors: {},
		};
	},
	computed: {
		filteredStok() {
			const query = this.stockQuery.trim().toLowerCase();
			return this.stok
				.filter((item) => {
					if (!query) {
						return true;
					}
					return (
						item.kode.toLowerCase().includes(query) ||
						item.judul.toLowerCase().includes(query)
					);
				})
				.filter((item) => {
					if (!this.selectedKategori) {
						return true;
					}
					return item.kategori === this.selectedKategori;
				})
				.filter((item) => {
					if (!this.selectedUpbjj) {
						return true;
					}
					return item.upbjj === this.selectedUpbjj;
				})
				.filter((item) => {
					if (!this.showLowOnly) {
						return true;
					}
					return item.qty <= item.safety;
				});
		},
		lowStockCount() {
			return this.stok.filter((item) => item.qty <= item.safety).length;
		},
		totalStockValue() {
			return this.stok.reduce((total, item) => total + item.harga * item.qty, 0);
		},
	},
	watch: {
		stockQuery(newValue) {
			this.statusMessage = newValue ? "Filter stok aktif." : "";
		},
		selectedKategori(newValue) {
			this.statusMessage = newValue ? "Filter kategori aktif." : "";
		},
		stok: {
			handler() {
				if (this.stok.length > this.lastStockCount) {
					window.alert("Data stok bertambah.");
				}
				this.lastStockCount = this.stok.length;
			},
			deep: true,
		},
		filteredStok: {
			handler() {
				if (this.dataTable) {
					this.dataTable.destroy();
				}
				this.updateKey++;
				this.$nextTick(() => {
					this.initDataTable();
				});
			},
			deep: true,
		},
	},
	mounted() {
		this.lastStockCount = this.stok.length;
		this.$nextTick(() => {
			this.initDataTable();
		});
	},
	beforeUnmount() {
		if (this.dataTable) {
			this.dataTable.destroy();
		}
	},
	methods: {
		initDataTable() {
			const tableElement = this.$el.querySelector('.stock-table');
			if (tableElement) {
				this.dataTable = $(tableElement).DataTable({
					paging: false,
					searching: false,
					ordering: true,
					info: false,
					destroy: true
				});
			}
		},
		formatRupiah(value) {
			return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
		},
		getStockStatus(item) {
			return item.qty <= item.safety ? "Menipis" : "Aman";
		},
		validateForm() {
			const errors = {};
			if (!this.form.kode.trim()) {
				errors.kode = "Kode wajib diisi.";
			}
			if (!this.form.judul.trim()) {
				errors.judul = "Judul wajib diisi.";
			}
			if (!this.form.kategori) {
				errors.kategori = "Kategori wajib dipilih.";
			}
			if (!this.form.upbjj) {
				errors.upbjj = "UPBJJ wajib dipilih.";
			}
			if (!this.form.lokasiRak.trim()) {
				errors.lokasiRak = "Lokasi rak wajib diisi.";
			}
			if (!this.form.harga || Number(this.form.harga) <= 0) {
				errors.harga = "Harga harus lebih dari 0.";
			}
			if (!this.form.qty || Number(this.form.qty) < 0) {
				errors.qty = "Qty harus diisi.";
			}
			if (!this.form.safety || Number(this.form.safety) < 0) {
				errors.safety = "Safety harus diisi.";
			}
			this.errors = errors;
			return Object.keys(errors).length === 0;
		},
		addStock() {
			if (!this.validateForm()) {
				this.statusMessage = "Periksa form, masih ada data yang kosong.";
				return;
			}
			this.stok.push({
				kode: this.form.kode.trim(),
				judul: this.form.judul.trim(),
				kategori: this.form.kategori,
				upbjj: this.form.upbjj,
				lokasiRak: this.form.lokasiRak.trim(),
				harga: Number(this.form.harga),
				qty: Number(this.form.qty),
				safety: Number(this.form.safety),
				catatanHTML: this.form.catatan.trim() || "-",
			});
			this.form = {
				kode: "",
				judul: "",
				kategori: "",
				upbjj: "",
				lokasiRak: "",
				harga: "",
				qty: "",
				safety: "",
				catatan: "",
			};
			this.errors = {};
			this.statusMessage = "Item stok berhasil ditambahkan.";
		},
	},
	template: `
		<section class="section-card">
			<div class="section-head">
				<div>
					<span class="badge">STOCK</span>
					<h1>Monitoring Stok Bahan Ajar</h1>
					<p class="muted">Pantau stok, safety, dan catatan logistik untuk setiap paket.</p>
				</div>
			</div>

			<div class="filters">
				<div class="input-group">
					<label>Search</label>
					<input v-model="stockQuery" type="text" placeholder="Cari kode atau judul" />
				</div>
				<div class="input-group">
					<label>Kategori</label>
					<select v-model="selectedKategori">
						<option value="">Semua</option>
						<option v-for="kategori in kategoriList" :key="kategori" :value="kategori">
							{{ kategori }}
						</option>
					</select>
				</div>
				<div class="input-group">
					<label>UPBJJ</label>
					<select v-model="selectedUpbjj">
						<option value="">Semua</option>
						<option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
							{{ upbjj }}
						</option>
					</select>
				</div>
				<label class="check-line">
					<input v-model="showLowOnly" type="checkbox" />
					Tampilkan hanya stok menipis
				</label>
			</div>

			<p class="hint" v-show="statusMessage" v-text="statusMessage"></p>

			<div class="table-wrap" :key="updateKey">
				<table class="stock-table">
					<thead>
						<tr>
							<th>Kode</th>
							<th>Judul</th>
							<th>Kategori</th>
							<th>UPBJJ</th>
							<th>Rak</th>
							<th>Harga</th>
							<th>Qty</th>
							<th>Status</th>
							<th>Catatan</th>
						</tr>
					</thead>
					<tbody v-if="filteredStok.length">
						<tr v-for="item in filteredStok" :key="item.kode">
							<td class="mono">{{ item.kode }}</td>
							<td>{{ item.judul }}</td>
							<td>{{ item.kategori }}</td>
							<td>{{ item.upbjj }}</td>
							<td>{{ item.lokasiRak }}</td>
							<td class="mono">{{ formatRupiah(item.harga) }}</td>
							<td class="mono">{{ item.qty }}</td>
							<td>
								<span class="status" :class="{ 'status-low': item.qty <= item.safety }">
									{{ getStockStatus(item) }}
								</span>
							</td>
							<td><span v-html="item.catatanHTML"></span></td>
						</tr>
					</tbody>
					<tbody v-else>
						<tr>
							<td colspan="9">Tidak ada data yang sesuai filter.</td>
						</tr>
					</tbody>
				</table>
			</div>

			<form class="stock-form" @submit.prevent="addStock">
				<div class="form-grid">
					<div class="input-group">
						<label>Kode</label>
						<input v-model.trim="form.kode" type="text" placeholder="EKMA4116" />
						<span v-if="errors.kode" class="error">{{ errors.kode }}</span>
					</div>
					<div class="input-group">
						<label>Judul</label>
						<input v-model.trim="form.judul" type="text" placeholder="Judul bahan ajar" />
						<span v-if="errors.judul" class="error">{{ errors.judul }}</span>
					</div>
					<div class="input-group">
						<label>Kategori</label>
						<select v-model="form.kategori">
							<option value="">Pilih kategori</option>
							<option v-for="kategori in kategoriList" :key="kategori" :value="kategori">
								{{ kategori }}
							</option>
						</select>
						<span v-if="errors.kategori" class="error">{{ errors.kategori }}</span>
					</div>
					<div class="input-group">
						<label>UPBJJ</label>
						<select v-model="form.upbjj">
							<option value="">Pilih UPBJJ</option>
							<option v-for="upbjj in upbjjList" :key="upbjj" :value="upbjj">
								{{ upbjj }}
							</option>
						</select>
						<span v-if="errors.upbjj" class="error">{{ errors.upbjj }}</span>
					</div>
					<div class="input-group">
						<label>Lokasi Rak</label>
						<input v-model.trim="form.lokasiRak" type="text" placeholder="R1-A1" />
						<span v-if="errors.lokasiRak" class="error">{{ errors.lokasiRak }}</span>
					</div>
					<div class="input-group">
						<label>Harga</label>
						<input v-model.number="form.harga" type="number" min="0" placeholder="65000" />
						<span v-if="errors.harga" class="error">{{ errors.harga }}</span>
					</div>
					<div class="input-group">
						<label>Qty</label>
						<input v-model.number="form.qty" type="number" min="0" placeholder="10" />
						<span v-if="errors.qty" class="error">{{ errors.qty }}</span>
					</div>
					<div class="input-group">
						<label>Safety</label>
						<input v-model.number="form.safety" type="number" min="0" placeholder="5" />
						<span v-if="errors.safety" class="error">{{ errors.safety }}</span>
					</div>
					<div class="input-group full">
						<label>Catatan (HTML allowed)</label>
						<textarea v-model.trim="form.catatan" rows="3" placeholder="Catatan opsional"></textarea>
					</div>
				</div>
				<div class="form-actions">
					<button class="primary" type="submit">Tambah Stok</button>
					<span class="helper" v-if="Object.keys(errors).length">Lengkapi semua input wajib.</span>
				</div>
			</form>
		</section>
	`,
};
