clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
f = @(t) v0*t - 0.5*d_brake*t.^2 - d_target;
t0 = 1; t1 = 2; e = 1e-4; n = 50;
ts = [t0 t1];

for i = 1:n
    t2 = t1 - f(t1) * (t1 - t0) / (f(t1) - f(t0));
    ts(end+1) = t2;
    fprintf('Iteration %d: t = %.6f, error = %.6f\n', i, t2, abs(t2 - t1));
    if abs(t2 - t1) < e
        fprintf('Root found at t = %.6f after %d iterations\n', t2, i);
        break;
    end
    t0 = t1;
    t1 = t2;
end

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(ts, v0*ts - 0.5*d_brake*ts.^2, 'ro-', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Secant Method - Car Distance vs Time');
grid on; hold off;
