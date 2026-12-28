clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
f = @(t) v0*t - 0.5*d_brake*t.^2 - d_target;
df = @(t) v0 - d_brake*t;
t0 = 1; e = 1e-4; n = 50;

for i = 1:n
    t_new = t0 - f(t0) / df(t0);
    fprintf('Iteration %d: t = %.6f, f(t) = %.6f\n', i, t_new, f(t_new));
    if abs(t_new - t0) < e
        fprintf('Root found at t = %.6f after %d iterations\n', t_new, i);
        break;
    end
    t0 = t_new;
end

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(t_new, d_target, 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Newton-Raphson Method - Car Distance vs Time');
grid on; hold off;
