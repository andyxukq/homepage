// Collapsible blocks (Awards, Education): click the heading to slide it open or closed
document.addEventListener('DOMContentLoaded', function () {
	document.querySelectorAll('.edu-toggle').forEach(function (button) {
		button.addEventListener('click', function () {
			const box = button.closest('.research-edu');
			const open = box.classList.toggle('open');
			button.setAttribute('aria-expanded', open ? 'true' : 'false');
		});
	});
});
