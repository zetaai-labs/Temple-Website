package com.dhabaleswara.temple.config;

import com.dhabaleswara.temple.model.*;
import com.dhabaleswara.temple.model.Ritual.Access;
import com.dhabaleswara.temple.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seed(AdminUserRepository users, RitualRepository rituals, FestivalRepository festivals,
                           PasswordEncoder encoder,
                           @Value("${app.admin.username}") String adminUser,
                           @Value("${app.admin.password}") String adminPass) {
        return args -> {
            if (users.findByUsername(adminUser).isEmpty()) {
                AdminUser u = new AdminUser();
                u.setUsername(adminUser);
                u.setPassword(encoder.encode(adminPass));
                u.setRole("ADMIN");
                users.save(u);
                System.out.println(">>> Default admin created: " + adminUser + " (change the password after first login!)");
            }
            if (rituals.count() == 0) {
                r(rituals, 1, "04:30–05:00 AM", "Mangala Alati", "Early morning awakening", Access.PUBLIC);
                r(rituals, 2, "05:00–06:00 AM", "Dwarapuja & Mahasnana", "Opening and sacred bathing rituals", Access.PUBLIC);
                r(rituals, 3, "08:30–09:15 AM", "Balabhoga & Morning Aarti", "Morning offering and worship", Access.PUBLIC);
                r(rituals, 4, "11:30 AM–12:00 PM", "Raja Bhoga", "Mid-day royal feast", Access.CLERGY_ONLY);
                r(rituals, 5, "12:00–01:00 PM", "Rudra Abhisheka", "Midday worship", Access.PUBLIC);
                r(rituals, 6, "01:00–04:00 PM", "Pahada", "Temple doors closed", Access.CLOSED);
                r(rituals, 7, "06:30–07:30 PM", "Sandhya Aarti", "Twilight offering", Access.PUBLIC);
                r(rituals, 8, "09:30–10:00 PM", "Shayan Aarti", "Cosmic rest", Access.CLERGY_ONLY);
            }
            if (festivals.count() == 0) {
                // Festival list and wording from the official temple website
                f(festivals, 1, "Maha Shivaratri", "The Great Night of Shiva, celebrated with night-long prayers and rituals.", "lucide:moon-star");
                f(festivals, 2, "Bada Osha", "The biggest festival of Dhabaleswar, famous for its grand fair and Gaja Bhoga.", "lucide:flame");
                f(festivals, 3, "Sitalasasti", "The divine marriage of Lord Shiva and Goddess Parvati, celebrated with grand processions.", "lucide:heart");
                f(festivals, 4, "Makar Sankranti", "The Sun's transition, celebrated with holy dips and the Makar Chaula offering.", "lucide:sun");
                f(festivals, 5, "Pana Sankranti", "Odia New Year with cooling Pana, temple worship and prayers for a blessed year.", "lucide:glass-water");
                f(festivals, 6, "Naga Chaturthi", "Serpent worship with prayers for protection, fertility and family welfare.", "lucide:shell");
                f(festivals, 7, "Pausha Purnima", "The winter full moon, with special abhishek, alankara and charity.", "lucide:moon");
                f(festivals, 8, "Dola Purnima", "The festival of colours, celebrated with divine processions.", "lucide:palette");
                f(festivals, 9, "Kartika Purnima", "Boita Bandana, remembering the maritime glory of ancient Kalinga.", "lucide:sailboat");
            }
        };
    }

    private void r(RitualRepository repo, int order, String time, String name, String desc, Access a) {
        Ritual x = new Ritual();
        x.setSortOrder(order); x.setTimeLabel(time); x.setName(name); x.setDescription(desc); x.setAccess(a);
        repo.save(x);
    }

    private void f(FestivalRepository repo, int order, String name, String desc, String icon) {
        Festival x = new Festival();
        x.setSortOrder(order); x.setName(name); x.setDescription(desc); x.setIcon(icon);
        repo.save(x);
    }
}
