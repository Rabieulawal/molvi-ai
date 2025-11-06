/**
 * prayer.js
 * Handles Prayer Times and Qibla features.
 */
import * as utils from '../utils.js';
import * as api from '../api.js';

export async function fetchAndDisplayPrayerTimes() {
    utils.$('#date').value = utils.todayDDMMYYYY();
    const city = utils.$('#city').value, country = utils.$('#country').value, method = utils.$('#method').value, date = utils.$('#date').value;
    utils.$('#prayerOut').textContent = 'Loading…';
    utils.$('#datesOut').textContent = '';
    try {
        const data = await api.fetchPrayerData(city, country, method, date);
        utils.$('#prayerOut').innerHTML = Object.entries(data.timings).map(([k, v]) => `<div class="flex" style="justify-content: space-between; padding: 4px 0;"><span class="kbd">${k}</span><b>${v}</b></div>`).join('');
        utils.$('#datesOut').innerHTML = `<div class="flex"><span class="kbd">Gregorian</span> ${data.date.gregorian.date}</div>\n<div class="flex"><span class="kbd">Hijri</span> ${data.date.hijri.date}</div>`;
    } catch (e) {
        utils.$('#prayerOut').textContent = '[Error] Could not fetch timings.';
    }
}

export async function getQiblaDirection() {
    utils.$('#qiblaInstructions').textContent = 'Getting location...';
    try {
        const position = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { timeout: 10000, enableHighAccuracy: true }));
        const { coords } = position;
        const data = await api.fetchQiblaData(coords.latitude, coords.longitude);
        const qiblaBearing = Math.round(data.direction);
        utils.$('#qiblaAngle').textContent = qiblaBearing;
        utils.$('#qiblaInstructions').textContent = 'Rotate device to align with North.';
        if ('DeviceOrientationEvent' in window) {
            window.addEventListener('deviceorientation', (e) => drawCompass(e.webkitCompassHeading || (360 - e.alpha), qiblaBearing));
        } else {
            utils.$('#qiblaInstructions').textContent = 'Compass not supported.';
            drawCompass(0, qiblaBearing);
        }
    } catch (e) {
        if (e.code === 1) {
            utils.$('#qiblaInstructions').textContent = `Error: Location permission denied.`;
        } else {
            utils.$('#qiblaInstructions').textContent = `Error: ${e.message}.`;
        }
    }
}

export function drawCompass(heading = 0, qiblaBearing = 0) {
    const ctx = utils.$('#compass').getContext('2d'), C = 140;
    ctx.clearRect(0, 0, 280, 280);
    ctx.beginPath();
    ctx.arc(C, C, C - 8, 0, Math.PI * 2);
    ctx.strokeStyle = 'var(--border-color)';
    ctx.lineWidth = 8;
    ctx.stroke();
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate(-heading * Math.PI / 180);
    ctx.textAlign = 'center';
    ctx.font = 'bold 18px system-ui';
    ctx.fillStyle = 'var(--text)';
    ctx.fillText('N', 0, -(C - 25));
    ctx.restore();
    const angle = (qiblaBearing - heading) * Math.PI / 180;
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, -C + 15);
    ctx.lineTo(12, -C + 40);
    ctx.lineTo(-12, -C + 40);
    ctx.closePath();
    ctx.fillStyle = 'var(--accent)';
    ctx.fill();
    ctx.restore();
}
