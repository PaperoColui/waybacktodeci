/* Runs before the page is drawn: marks that JavaScript is on and decides
   whether to play the opening animation (once per visit). */
(function () {
    var h = document.documentElement, seen = false;
    h.classList.add('js');
    try {
        seen = sessionStorage.getItem('wbtd-intro') === '1';
        sessionStorage.setItem('wbtd-intro', '1');
    } catch (e) {
        seen = location.host !== '' && document.referrer.indexOf(location.host) !== -1;
    }
    if (!seen) h.classList.add('intro-on');
})();
