export const Sidebar = {
	name: "Sidebar",
	props: {
		currentPage: {
			type: String,
			default: "stock",
		},
	},
	emits: ["change-page"],
	data() {
		return {
			links: [
				{ label: "Stock", icon: "S", page: "stock" },
				{ label: "Tracking DO", icon: "T", page: "tracking" },
				// { label: "Paket", icon: "P", page: "paket" },
				// { label: "Pengiriman", icon: "K", page: "pengiriman" },
				// { label: "Laporan", icon: "R", page: "laporan" },
			],
		};
	},
	template: `
		<aside class="sidebar">

			<nav class="nav-list">
				<a
					v-for="link in links"
					:key="link.label"
					class="nav-item"
					:class="{ 'is-active': link.page === currentPage }"
					href="#"
					@click.prevent="$emit('change-page', link.page)"
				>
					<span class="nav-icon">{{ link.icon }}</span>
					{{ link.label }}
				</a>
			</nav>

			<div class="sidebar-footer">
			</div>
		</aside>
	`,
};
