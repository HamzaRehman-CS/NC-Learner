clear; clc; close all;
v0 = 20; d_brake = 4; d_target = 35;
g = @(t) (d_target + 0.5*d_brake*t.^2) / v0;
t0 = 1; e = 1e-4; n = 50;

for i = 1:n
    t_new = g(t0);
    if abs(t_new - t0) < e
        break;
    end
    t0 = t_new;
end
fprintf('Root = %.6f found in %d iterations\n', t_new, i);

t = linspace(0, 5, 200);
dist = v0*t - 0.5*d_brake*t.^2;
plot(t, dist, 'b', 'LineWidth', 1.5); hold on;
yline(d_target, 'k--');
plot(t_new, d_target, 'ro', 'MarkerFaceColor', 'r');
xlabel('Time (s)'); ylabel('Distance (m)');
title('Fixed-Point Iteration - Car Distance vs Time');
grid on; hold off;
