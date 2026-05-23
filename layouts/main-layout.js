import { Navbar } from "../components/navbar.js";
import { Sidebar } from "../components/sidebar.js";
import { appData } from "../data/data.js";
import { StockApp } from "../js/stock-app.js";
import { TrackingApp } from "../js/tracking-app.js";

export const MainLayout = {
	name: "MainLayout",
	components: {
		Navbar,
		Sidebar,
		StockApp,
		TrackingApp,
	},
	data() {
		return {
			...appData,
			isSidebarOpen: false,
			currentPage: "stock",
		};
	},
	methods: {
		toggleSidebar() {
			this.isSidebarOpen = !this.isSidebarOpen;
		},
		closeSidebar() {
			this.isSidebarOpen = false;
		},
		setPage(page) {
			this.currentPage = page;
			this.isSidebarOpen = false;
		},
	},
	template: `
		<div>
			<Navbar :is-sidebar-open="isSidebarOpen" @toggle-sidebar="toggleSidebar" />
			<div class="app-shell" :class="{ 'sidebar-open': isSidebarOpen }">
				<div class="overlay" @click="closeSidebar"></div>
				<Sidebar :current-page="currentPage" @change-page="setPage" />
				<main class="main-area">
					<StockApp
						v-if="currentPage === 'stock'"
						:stok="stok"
						:upbjj-list="upbjjList"
						:kategori-list="kategoriList"
					/>
					<TrackingApp 
						v-else-if="currentPage === 'tracking'" 
						:tracking="tracking" 
						:pengiriman-list="pengirimanList"
						:paket-list="paket"
					/>
					<section v-else class="section-card">
						<div class="section-head">
							<div>
								<span class="badge">INFO</span>
								<h1>Halaman dalam pengembangan</h1>
								<p class="muted">Pilih menu lain atau lanjutkan implementasi berikutnya.</p>
							</div>
						</div>
					</section>
				</main>
			</div>
		</div>
	`,
};
