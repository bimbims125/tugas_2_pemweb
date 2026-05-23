export const Navbar = {
	name: "Navbar",
	props: {
		isSidebarOpen: {
			type: Boolean,
			default: false,
		},
	},
	emits: ["toggle-sidebar"],
	template: `
		<header class="nav-top">
			<div class="nav-wrap">
				<div class="brand">
					<div class="brand-dot"></div>
					<div>
						<div class="brand-title">TUGAS 2 VUE.JS</div>
						<div class="brand-sub">Dashboard</div>
					</div>
				</div>

				<div class="nav-actions">
					<button class="burger" :class="{ 'is-open': isSidebarOpen }" type="button" @click="$emit('toggle-sidebar')" aria-label="Toggle menu">
						<span></span>
						<span></span>
						<span></span>
					</button>
				</div>
			</div>
		</header>
	`,
};
