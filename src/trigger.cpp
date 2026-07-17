#include <iostream>
#include <vector>
#include <thread>
#include <queue>
#include <mutex>
#include <condition_variable>
#include <atomic>
#include <chrono>
#include <random>
#include <cmath>
#include <memory>
#include <iomanip>

// Explicitly pull in the header-only web library we downloaded
#include "httplib.h"

// Structure representing raw detector telemetry data for a sub-atomic event
struct ParticleEvent 
{
    uint64_t event_id;
    double transverse_momentum;  // Main discriminator tracking particle energy (GeV)
    double eta;                 // Pseudorapidity (spatial angle)
    double phi;                 // Azimuthal angle
    float tracker_hits[8];      // Sensor array data mimicking silicon tracker layers
};

// Thread-Safe Queue for high-velocity cross-thread data ingestion
class EventQueue 
{
private:
    std::queue<std::shared_ptr<ParticleEvent>> queue_;
    std::mutex mutex_;
    std::condition_variable cv_;
    std::atomic<bool> shutdown_{false};

public:
    void push(std::shared_ptr<ParticleEvent> event) 
    {
        std::lock_guard<std::mutex> lock(mutex_);
        queue_.push(std::move(event));
        cv_.notify_one();
    }

    bool pop(std::shared_ptr<ParticleEvent>& event) 
    {
        std::unique_lock<std::mutex> lock(mutex_);
        cv_.wait(lock, [this]() { return !queue_.empty() || shutdown_.load(); });
        
        if (queue_.empty()) return false;
        
        event = std::move(queue_.front());
        queue_.pop();
        return true;
    }

    void deactivate() 
    {
        shutdown_.store(true);
        cv_.notify_all();
    }
};

// Hardware Filtering Engine running the physics invariant threshold checks
class FilteringEngine 
{
private:
    EventQueue& input_queue_;
    std::atomic<uint64_t>& processed_counter_;
    std::atomic<uint64_t>& retained_counter_;
    const std::atomic<double>& pt_threshold_ref_; // Using thread-safe atomic double reference

public:
    FilteringEngine(EventQueue& input, std::atomic<uint64_t>& processed, 
                    std::atomic<uint64_t>& retained, const std::atomic<double>& threshold_ref)
        : input_queue_(input), processed_counter_(processed), 
          retained_counter_(retained), pt_threshold_ref_(threshold_ref) {}

    void execute_worker_loop() 
    {
        std::shared_ptr<ParticleEvent> event;
        
        while (input_queue_.pop(event)) 
        {
            processed_counter_.fetch_add(1, std::memory_order_relaxed);
            
            // Read runtime threshold atomically from the UI slider hook
            if (event->transverse_momentum > pt_threshold_ref_.load(std::memory_order_relaxed)) 
            {
                
                float hits_accumulator = 0.0f;
                for (int i = 0; i < 8; ++i) {
                    hits_accumulator += std::sin(event->tracker_hits[i]);
                }

                if (std::abs(hits_accumulator) > 0.1f) {
                    retained_counter_.fetch_add(1, std::memory_order_relaxed);
                }
            }
        }
    }
};

int main() 
{
    const unsigned int hardware_threads = std::thread::hardware_concurrency();

    EventQueue data_pipeline;
    
    // Static allocations ensure thread safety during asynchronous web server polling loops
    static std::atomic<uint64_t> total_processed{0};
    static std::atomic<uint64_t> total_retained{0};
    static std::atomic<double> active_pt_threshold{75.0}; // Configurable user input state

    std::cout << "========================================================\n";
    std::cout << "   INITIALIZING RE-ENGINEERED CERN DAQ TRIGGER HUB     \n";
    std::cout << "========================================================\n";
    std::cout << "Hardware Inventory: Spawning " << hardware_threads << " Parallel Worker Cores...\n";

    // 1. Initialize Thread Pool Allocation (Your 16 cores)
    std::vector<std::thread> thread_pool;
    FilteringEngine engine(data_pipeline, total_processed, total_retained, active_pt_threshold);
    
    for (unsigned int i = 0; i < hardware_threads; ++i) {
        thread_pool.emplace_back(&FilteringEngine::execute_worker_loop, &engine);
    }

    // ====================================================================
    // EMBEDDED C++ WEB SERVER CORE THREAD (THREADS 17)
    // ====================================================================
    std::thread web_server_thread([]() 
    {
        httplib::Server svr;

        // Route A: Outbound GET Stream to update React layout states
        svr.Get("/api/telemetry", [](const httplib::Request&, httplib::Response& res) 
        {
            uint64_t proc = total_processed.load();
            uint64_t ret = total_retained.load();
            double current_thresh = active_pt_threshold.load();
            double factor = (ret == 0) ? 1.0 : (double)proc / ret;

            std::string json_payload = "{"
                "\"processed\":" + std::to_string(proc) + ","
                "\"retained\":" + std::to_string(ret) + ","
                "\"reduction_factor\":" + std::to_string(factor) + ","
                "\"current_threshold\":" + std::to_string(current_thresh) + ""
                "}";
            
            res.set_header("Access-Control-Allow-Origin", "*");
            res.set_content(json_payload, "application/json");
        });

        // Route B: Inbound POST Route to intercept user config sliders
        svr.Post("/api/config", [](const httplib::Request& req, httplib::Response& res) 
        {
            try {
                size_t val_pos = req.body.find("\"threshold\":");
                if (val_pos != std::string::npos) 
                {
                    std::string val_str = req.body.substr(val_pos + 12);
                    val_str = val_str.substr(0, val_str.find_first_of(",}"));
                    double target_value = std::stod(val_str);
                    
                    // Direct architectural runtime memory mutation
                    active_pt_threshold.store(target_value);
                    std::cout << "🎛️ [C++ Core] Invariant Threshold mutated to: " << target_value << " GeV\n";
                }
            } catch (...) {}
            
            res.set_header("Access-Control-Allow-Origin", "*");
            res.set_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
            res.set_header("Access-Control-Allow-Headers", "Content-Type");
            res.set_content("{\"status\":\"updated\"}", "application/json");
        });

        // Options bypass structure for browser connection safety validations
        svr.Options("/api/config", [](const httplib::Request&, httplib::Response& res) 
        {
            res.set_header("Access-Control-Allow-Origin", "*");
            res.set_header("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
            res.set_header("Access-Control-Allow-Headers", "Content-Type");
            res.status = 200;
        });

        std::cout << "🌐 [C++ Server] Interactive Telemetry Port Live at http://127.0.0.1:8085\n";
        
        if (!svr.listen("127.0.0.1", 8085)) {
            std::cout << "❌ ERROR: Server socket failed to bind to port 8080!\n";
        }
    });
    web_server_thread.detach(); 
    // ====================================================================

    // 2. High-Velocity Generator: Runs infinitely to supply a constant real-time stream
    std::mt19937_64 generator(42); 
    std::uniform_real_distribution<double> pt_dist(10.0, 120.0);
    std::uniform_real_distribution<double> spatial_dist(-2.5, 2.5);

    std::cout << "🚀 Ingesting pipeline telemetry stream loop. Close terminal window manually to stop execution.\n\n";

    while (true) {
        auto ev = std::make_shared<ParticleEvent>();
        ev->event_id = 0; // Infinite tracking loop doesn't require hard indexes
        ev->transverse_momentum = pt_dist(generator);
        ev->eta = spatial_dist(generator);
        ev->phi = spatial_dist(generator);
        for (int j = 0; j < 8; ++j) ev->tracker_hits[j] = static_cast<float>(pt_dist(generator));

        data_pipeline.push(std::move(ev));
        
        // Prevents memory tables from overflowing before workers process elements
        std::this_thread::sleep_for(std::chrono::microseconds(10));
    }

    return 0;
}